import { useEffect, useRef, useState, type FormEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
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
import { VacancyGeneralFields } from "./vacancy-general-fields"
import { VacancyRequirementsFields } from "./vacancy-requirements-fields"
import {
  getFieldStep,
  focusVacancyField,
  vacancyFieldOrder,
  vacancyFormSteps,
  type VacancyFormStep,
} from "./vacancy-form-steps"
import {
  getInitialVacancyForm,
  normalizeVacancyField,
  normalizeVacancyFields,
  normalizeVacancyForm,
  validateVacancyForm,
  type VacancyFormErrors,
  type VacancyTextField,
} from "./vacancy-form-validation"
import {
  isVacancyStatus,
  type Vacancy,
  type VacancyFormValues,
  type VacancyStatus,
} from "./vacancy-types"
import { VacancyDiscardDialog } from "./vacancy-discard-dialog"
import { VacancyFormPreview } from "./vacancy-form-preview"
import {
  restDaysForWorkDays,
  suggestedScheduleForShift,
} from "./vacancy-options"
import "./vacancy-form-dialog.css"

type VacancyFormDialogProps = {
  open: boolean
  /** The vacancy being edited; null creates a new one. */
  vacancy: Vacancy | null
  /** Prefills a new vacancy as a draft copy of this one. */
  duplicateOf?: Vacancy | null
  onClose: () => void
  onSave: (values: VacancyFormValues, requestId: string) => Promise<void>
}

export function VacancyFormDialog({
  open,
  vacancy,
  duplicateOf = null,
  onClose,
  onSave,
}: VacancyFormDialogProps) {
  const reducedMotion = useReducedMotion()
  const [initialValues] = useState(() =>
    duplicateOf
      ? { ...getInitialVacancyForm(duplicateOf), status: "draft" as const }
      : getInitialVacancyForm(vacancy)
  )
  const [values, setValues] = useState(initialValues)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [requestId] = useState(() => crypto.randomUUID())
  const [step, setStep] = useState<VacancyFormStep>(0)
  const [stepDirection, setStepDirection] = useState<-1 | 0 | 1>(0)
  const [touched, setTouched] = useState<
    Partial<Record<keyof VacancyFormValues, boolean>>
  >({})
  const [attemptedSteps, setAttemptedSteps] = useState<
    ReadonlySet<VacancyFormStep>
  >(() => new Set())
  const [savingAs, setSavingAs] = useState<VacancyStatus | null>(null)
  const saving = savingAs !== null
  const [saveError, setSaveError] = useState("")
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const stepFieldsRef = useRef<HTMLDivElement>(null)
  const pendingFocusField = useRef<keyof VacancyFormValues | null>(null)
  const previousStep = useRef(step)
  const isEditing = vacancy !== null
  const isLastStep = step === vacancyFormSteps.length - 1
  const dirty = JSON.stringify(values) !== JSON.stringify(initialValues)
  // Editing a live vacancy only saves; anything else can publish or stay hidden.
  const keepsPublished = vacancy?.status === "published"
  const draftStatus: VacancyStatus = vacancy?.status ?? "draft"
  const currentStepFields: readonly (keyof VacancyFormValues)[] =
    vacancyFormSteps[step].fields
  const stepErrors = validateVacancyForm(values, currentStepFields)
  const visibleErrors = Object.fromEntries(
    currentStepFields
      .filter(
        (field) =>
          (touched[field] || attemptedSteps.has(step)) && stepErrors[field]
      )
      .map((field) => [field, stepErrors[field]])
  ) as VacancyFormErrors

  useEffect(() => {
    stepFieldsRef.current?.scrollTo({ top: 0 })
    if (previousStep.current === step) return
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

  useEffect(() => {
    if (!open || !dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [open, dirty])

  function requestClose() {
    if (saving) return
    if (dirty) setConfirmDiscard(true)
    else onClose()
  }

  function goToStep(nextStep: VacancyFormStep) {
    setStepDirection(nextStep === step ? 0 : nextStep > step ? 1 : -1)
    setStep(nextStep)
  }

  function updateField<Key extends keyof VacancyFormValues>(
    field: Key,
    value: VacancyFormValues[Key]
  ) {
    setValues((current) => {
      const next = { ...current, [field]: value }
      if (field === "workDays" && typeof value === "string") {
        const derivedRest = restDaysForWorkDays(value)
        if (derivedRest) next.restDays = derivedRest
      }
      if (field === "shift" && typeof value === "string") {
        const suggested = suggestedScheduleForShift(value)
        const previousSuggested = suggestedScheduleForShift(current.shift)
        if (
          suggested &&
          (!current.workSchedule || current.workSchedule === previousSuggested)
        ) {
          next.workSchedule = suggested
        }
      }
      return next
    })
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

    const chosenStatus = (event.nativeEvent as SubmitEvent).submitter?.dataset
      .status
    const status =
      chosenStatus && isVacancyStatus(chosenStatus) ? chosenStatus : "published"
    const normalizedValues = isLastStep
      ? { ...normalizeVacancyForm(values), status }
      : normalizeVacancyFields(values, currentStepFields)
    const nextErrors = validateVacancyForm(
      normalizedValues,
      isLastStep ? vacancyFieldOrder : currentStepFields
    )
    setValues(normalizedValues)
    setAttemptedSteps((current) => new Set(current).add(step))

    const currentStepError = currentStepFields.find(
      (field) => nextErrors[field]
    )
    if (currentStepError) {
      focusVacancyField(currentStepError)
      return
    }

    if (!isLastStep) {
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

    setSavingAs(status)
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
      setSavingAs(null)
    }
  }

  return (
    <Dialog
      onOpenChange={(nextOpen) => !nextOpen && requestClose()}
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
              {isEditing
                ? "Editar vacante: "
                : duplicateOf
                  ? "Duplicar vacante: "
                  : "Nueva vacante: "}
            </span>
            {vacancyFormSteps[step].title}
          </DialogTitle>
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
            {step === 0 ? (
              <VacancyGeneralFields
                errors={visibleErrors}
                onBlur={handleBlur}
                onChange={updateField}
                values={values}
              />
            ) : step === 1 ? (
              <VacancyDetailsFields
                errors={visibleErrors}
                onBlur={handleBlur}
                onChange={updateField}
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
              <VacancyFormPreview values={values} />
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
              {isLastStep && !keepsPublished && (
                <Button
                  aria-busy={savingAs === draftStatus}
                  data-status={draftStatus}
                  disabled={saving}
                  size="lg"
                  type="submit"
                  variant="outline"
                >
                  {savingAs === draftStatus && <Spinner aria-hidden="true" />}
                  {isEditing ? "Guardar sin publicar" : "Guardar borrador"}
                </Button>
              )}
              <Button
                aria-busy={savingAs === "published"}
                data-status="published"
                disabled={saving}
                size="lg"
                type="submit"
              >
                {savingAs === "published" && <Spinner aria-hidden="true" />}
                {!isLastStep
                  ? "Siguiente"
                  : keepsPublished
                    ? "Guardar cambios"
                    : "Publicar vacante"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
      <VacancyDiscardDialog
        onCancel={() => setConfirmDiscard(false)}
        onDiscard={() => {
          setConfirmDiscard(false)
          onClose()
        }}
        open={confirmDiscard}
      />
    </Dialog>
  )
}
