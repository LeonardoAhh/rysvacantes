import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import type { VacancyFormValues } from "./vacancy-types"
import { VacancyFieldError } from "./vacancy-field-error"
import { getVacancyFieldId } from "./vacancy-form-steps"
import { VacancyOptionSelect } from "./vacancy-option-select"
import {
  vacancyTextFields,
  type VacancyFormErrors,
} from "./vacancy-form-validation"

type DescriptionProfileField =
  "description" | "education" | "experience" | "requirements"

export function VacancyRequirementsFields({
  values,
  errors,
  onChange,
  onBlur,
}: {
  values: VacancyFormValues
  errors: VacancyFormErrors
  onChange: (field: DescriptionProfileField, value: string) => void
  onBlur: (field: DescriptionProfileField) => void
}) {
  const descriptionId = getVacancyFieldId("description")
  const educationId = getVacancyFieldId("education")
  const experienceId = getVacancyFieldId("experience")
  const requirementsId = getVacancyFieldId("requirements")

  return (
    <>
      <div className="vacancy-form-field vacancy-form-field-wide">
        <Label htmlFor={descriptionId}>
          {vacancyTextFields.description.label}
        </Label>
        <Textarea
          aria-describedby={
            errors.description ? `${descriptionId}-error` : undefined
          }
          aria-invalid={Boolean(errors.description)}
          id={descriptionId}
          maxLength={vacancyTextFields.description.maxLength}
          onBlur={() => onBlur("description")}
          onChange={(event) => onChange("description", event.target.value)}
          required
          rows={5}
          value={values.description}
        />
        <VacancyFieldError field={descriptionId} message={errors.description} />
      </div>

      <p
        className="vacancy-field-hint vacancy-form-field-wide"
        id="vacancy-profile-hint"
      >
        Requisitos del perfil (opcionales).
      </p>

      <div className="vacancy-form-field">
        <Label htmlFor={educationId}>{vacancyTextFields.education.label}</Label>
        <VacancyOptionSelect
          describedBy="vacancy-profile-hint"
          error={errors.education}
          field="education"
          onBlur={() => onBlur("education")}
          onChange={(value) => onChange("education", value)}
          optional
          value={values.education}
        />
        <VacancyFieldError field={educationId} message={errors.education} />
      </div>

      <div className="vacancy-form-field">
        <Label htmlFor={experienceId}>
          {vacancyTextFields.experience.label}
        </Label>
        <Input
          aria-describedby={`vacancy-profile-hint${errors.experience ? ` ${experienceId}-error` : ""}`}
          aria-invalid={Boolean(errors.experience)}
          id={experienceId}
          maxLength={vacancyTextFields.experience.maxLength}
          onBlur={() => onBlur("experience")}
          onChange={(event) => onChange("experience", event.target.value)}
          placeholder="Ej. Sin experiencia o 1 año en producción"
          value={values.experience}
        />
        <VacancyFieldError field={experienceId} message={errors.experience} />
      </div>

      <div className="vacancy-form-field vacancy-form-field-wide">
        <Label htmlFor={requirementsId}>
          {vacancyTextFields.requirements.label}
        </Label>
        <Textarea
          aria-describedby={`vacancy-profile-hint vacancy-requirements-hint${errors.requirements ? ` ${requirementsId}-error` : ""}`}
          aria-invalid={Boolean(errors.requirements)}
          id={requirementsId}
          maxLength={vacancyTextFields.requirements.maxLength}
          onBlur={() => onBlur("requirements")}
          onChange={(event) => onChange("requirements", event.target.value)}
          placeholder={
            "Ej. Manejo de instrumentos de medición\nLectura de planos\nTrabajo en equipo"
          }
          value={values.requirements}
        />
        <p className="vacancy-field-hint" id="vacancy-requirements-hint">
          Escribe un conocimiento o habilidad por renglón.
        </p>
        <VacancyFieldError
          field={requirementsId}
          message={errors.requirements}
        />
      </div>
    </>
  )
}
