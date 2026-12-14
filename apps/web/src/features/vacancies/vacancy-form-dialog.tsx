import { useEffect, useRef, useState, type FormEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { getBusinessDate } from "@/lib/business-date"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { isPending } from "@/lib/text"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { WizardStepViewport } from "@/components/wizard-step-viewport"
import { VacancyDetailsFields } from "./vacancy-details-fields"
import {
  legalBenefitsLabel,
  parseBenefitSelection,
  serializeBenefitSelection,
} from "./vacancy-benefits"
import { VacancyGeneralFields } from "./vacancy-general-fields"
import { VacancyRequirementsFields } from "./vacancy-requirements-fields"
import {
  getFieldStep,
  getVacancyFieldId,
  vacancyFormSteps,
  type VacancyFormStep,
} from "./vacancy-form-steps"
import {
  normalizeVacancyField,
  normalizeVacancyForm,
  vacancyFieldOrder,
  validateVacancyForm,
  type VacancyFormErrors,
  type VacancyTextField,
} from "./vacancy-form-validation"
import type { Vacancy, VacancyFormValues } from "./vacancy-types"
import { splitVacancyShiftFromTitle } from "./vacancy-shift"
import {
  vacancyOptions,
  normalizeVacancyOption,
  formatVacancySalary,
  type VacancyOptionField,
} from "./vacancy-options"
import "./vacancy-form-dialog.css"

type VacancyFormDialogProps = {
  open: boolean
  vacancy: Vacancy | null
  onClose: () => void
  onSave: (values: VacancyFormValues, requestId: string) => Promise<void>
}

const emptyForm: VacancyFormValues = {
  title: "",
  shift: "",
  area: "",
  location: "",
  modality: "",
  employmentType: vacancyOptions.employmentType[0],
  description: "",
  education: "",
  experience: "",
  requirements: "",
  workSchedule: "",
  workDays: "",
  restDays: "",
  salary: "",
  salaryPeriod: null,
  benefits: legalBenefitsLabel,
  status: "draft",
  deadline: "",
}

function getInitialForm(vacancy: Vacancy | null): VacancyFormValues {
  if (!vacancy) return emptyForm

  const editableDetail = (value: string) =>
    vacancy.isDemo && isPending(value) ? "" : value
  const position = splitVacancyShiftFromTitle(vacancy.title, vacancy.shift)

  const values = {
    title: position.title,
    shift: position.shift,
    area: vacancy.area,
    location: vacancy.location,
    modality: vacancy.modality,
    employmentType: vacancy.employmentType,
    description: vacancy.isDemo ? "" : vacancy.description,
    education: vacancy.education,
    experience: vacancy.experience,
    requirements: vacancy.requirements,
    workSchedule: editableDetail(vacancy.workSchedule),
    workDays: editableDetail(vacancy.workDays),
    restDays: editableDetail(vacancy.restDays),
    salary: editableDetail(vacancy.salary),
    salaryPeriod: vacancy.salaryPeriod,
    benefits: serializeBenefitSelection(
      parseBenefitSelection(editableDetail(vacancy.benefits))
    ),
    status: vacancy.status,
    deadline: vacancy.deadline,
  } satisfies VacancyFormValues
  for (const field of Object.keys(vacancyOptions) as VacancyOptionField[]) {
    values[field] = normalizeVacancyOption(field, values[field])
  }
  values.salary = formatVacancySalary(values.salary)
  return values
}

function focusVacancyField(field: keyof VacancyFormValues) {
  const fieldElement = document.getElementById(getVacancyFieldId(field))
  const focusableSelector =
    'input:not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex="-1"])'
  const focusTarget =
    fieldElement instanceof HTMLElement &&
    fieldElement.matches(focusableSelector)
      ? fieldElement
      : fieldElement?.querySelector<HTMLElement>(focusableSelector)

  focusTarget?.focus()
}

export function VacancyFormDialog({
  open,
  vacancy,
  onClose,
  onSave,
}: VacancyFormDialogProps) {
  const reducedMotion = useReducedMotion()
  const [values, setValues] = useState(() => getInitialForm(vacancy))
  const [requestId] = useState(() => crypto.randomUUID())
  const [step, setStep] = useState<VacancyFormStep>(0)
  const [stepDirection, setStepDirection] = useState<-1 | 0 | 1>(0)
  const [touched, setTouched] = useState<
    Partial<Record<keyof VacancyFormValues, boolean>>
  >({})
  const [attemptedSteps, setAttemptedSteps] = useState<
    ReadonlySet<VacancyFormStep>
  >(() => new Set())
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const stepFieldsRef = useRef<HTMLDivElement>(null)
  const pendingFocusField = useRef<keyof VacancyFormValues | null>(null)
  const previousStep = useRef(step)
  const isEditing = vacancy !== null
  const today = getBusinessDate()
  const minimumDeadline =
    vacancy && vacancy.deadline < today ? vacancy.deadline : today
  const errors = validateVacancyForm(values, minimumDeadline)
  const visibleErrors = Object.fromEntries(
    vacancyFormSteps[step].fields
      .filter(
        (field) => (touched[field] || attemptedSteps.has(step)) && errors[field]
      )
      .map((field) => [field, errors[field]])
  ) as VacancyFormErrors

  useEffect(() => {
    stepFieldsRef.current?.scrollTo({ top: 0 })
    if (previousStep.current === step) {
      return
    }
    previousStep.current = step
    const pendingField = pendingFocusField.current
    pendingFocusField.current = null
    if (pendingField) {
      focusVacancyField(pendingField)
      return
    }
    if (document.activeElement?.matches(":focus-visible")) {
      stepHeadingRef.current?.focus({ preventScroll: true })
    }
  }, [step])

  function goToStep(nextStep: VacancyFormStep) {
    setStepDirection(nextStep === step ? 0 : nextStep > step ? 1 : -1)
    setStep(nextStep)
  }

  function updateField<Key extends keyof VacancyFormValues>(
    field: Key,
    value: VacancyFormValues[Key]
  ) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleBlur(field: VacancyTextField) {
    setValues((current) => ({
      ...current,
      [field]: normalizeVacancyField(field, current[field]),
    }))
    setTouched((current) => ({ ...current, [field]: true }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const normalizedValues = normalizeVacancyForm(values)
    const nextErrors = validateVacancyForm(normalizedValues, minimumDeadline)
    setValues(normalizedValues)
    setAttemptedSteps((current) => new Set(current).add(step))

    const currentStepError = vacancyFormSteps[step].fields.find(
      (field) => nextErrors[field]
    )
    if (currentStepError) {
      focusVacancyField(currentStepError)
      return
    }

    if (step < vacancyFormSteps.length - 1) {
      goToStep((step + 1) as VacancyFormStep)
      return
    }

    const firstInvalidField = vacancyFieldOrder.find(
      (field) => nextErrors[field]
    )
    if (firstInvalidField) {
      const targetStep = getFieldStep(firstInvalidField)
      setAttemptedSteps((current) => new Set(current).add(targetStep))
      if (targetStep === step) {
        focusVacancyField(firstInvalidField)
      } else {
        pendingFocusField.current = firstInvalidField
        goToStep(targetStep)
      }
      return
    }

    setSaving(true)
    setSaveError("")
    try {
      await onSave(normalizedValues, requestId)
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la vacante. Inténtalo de nuevo."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      onOpenChange={(nextOpen) => !nextOpen && !saving && onClose()}
      open={open}
    >
      <DialogContent
        className="vacancy-dialog-content"
        initialFocus={(openType) =>
          openType === "keyboard" ? stepHeadingRef.current : false
        }
        showCloseButton
      >
        <DialogHeader className="vacancy-dialog-header">
          <DialogTitle
            className="vacancy-dialog-title"
            id="vacancy-step-title"
            ref={stepHeadingRef}
            tabIndex={-1}
          >
            <span className="sr-only">
              {isEditing ? "Editar vacante: " : "Nueva vacante: "}
            </span>
            {vacancyFormSteps[step].title}
          </DialogTitle>
          <ol
            aria-label={`Paso ${step + 1} de ${vacancyFormSteps.length}: progreso del formulario`}
            className="vacancy-step-progress"
          >
            {vacancyFormSteps.map((item, index) => (
              <li
                aria-current={index === step ? "step" : undefined}
                aria-label={`Paso ${index + 1}: ${item.title}`}
                className={
                  index <= step ? "vacancy-step-progress-active" : undefined
                }
                key={item.title}
              />
            ))}
          </ol>
        </DialogHeader>

        <form className="vacancy-form" noValidate onSubmit={handleSubmit}>
          <WizardStepViewport
            className="vacancy-step-viewport"
            contentClassName="vacancy-step-fields"
            contentProps={{
              "aria-labelledby": "vacancy-step-title",
              role: "group",
            }}
            direction={stepDirection}
            scrollRef={stepFieldsRef}
            stepKey={step}
          >
            {step < 2 ? (
              <VacancyGeneralFields
                errors={visibleErrors}
                minimumDeadline={minimumDeadline}
                onBlur={handleBlur}
                onChange={updateField}
                onDeadlineBlur={() =>
                  setTouched((current) => ({ ...current, deadline: true }))
                }
                section={step === 0 ? "identity" : "conditions"}
                values={values}
              />
            ) : step === 2 ? (
              <VacancyRequirementsFields
                errors={visibleErrors}
                onBlur={handleBlur}
                onChange={updateField}
                values={values}
              />
            ) : (
              <VacancyDetailsFields
                errors={visibleErrors}
                onBlur={handleBlur}
                onChange={updateField}
                section={step === 3 ? "work" : "compensation"}
                values={values}
              />
            )}
          </WizardStepViewport>

          <AnimatePresence initial={false}>
            {saveError && (
              <motion.p
                animate={{ opacity: 1, y: 0 }}
                className="vacancy-form-save-error"
                exit={
                  reducedMotion
                    ? undefined
                    : { opacity: 0, y: -motionDistance.sm }
                }
                initial={
                  reducedMotion ? false : { opacity: 0, y: -motionDistance.sm }
                }
                role="alert"
                transition={
                  reducedMotion
                    ? instantTransition
                    : {
                        duration: motionDuration.fast,
                        ease: motionEase.standard,
                      }
                }
              >
                {saveError}
              </motion.p>
            )}
          </AnimatePresence>
          <DialogFooter className="vacancy-form-footer">
            <p className="vacancy-step-count tabular-nums">
              Paso {step + 1} de {vacancyFormSteps.length}
            </p>
            <div className="vacancy-form-actions">
              {step > 0 && (
                <Button
                  disabled={saving}
                  onClick={() => goToStep((step - 1) as VacancyFormStep)}
                  size="lg"
                  type="button"
                  variant="outline"
                >
                  Anterior
                </Button>
              )}
              <Button
                aria-busy={saving}
                disabled={saving}
                size="lg"
                type="submit"
              >
                {saving && <Spinner aria-hidden="true" />}
                {step === vacancyFormSteps.length - 1
                  ? isEditing
                    ? "Guardar cambios"
                    : "Crear vacante"
                  : "Siguiente"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
