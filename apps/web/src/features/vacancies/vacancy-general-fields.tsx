import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { VacancyFieldError } from "./vacancy-field-error"
import { getVacancyFieldId } from "./vacancy-form-steps"
import { VacancyOptionSelect } from "./vacancy-option-select"
import { defaultEmploymentType } from "./vacancy-options"
import {
  vacancyTextFields,
  type VacancyFormErrors,
  type VacancyTextField,
} from "./vacancy-form-validation"
import type { VacancyFormValues } from "./vacancy-types"

const selectFields = ["area", "location", "modality"] as const

type VacancyGeneralFieldsProps = {
  values: VacancyFormValues
  errors: VacancyFormErrors
  onChange: <Key extends keyof VacancyFormValues>(
    field: Key,
    value: VacancyFormValues[Key]
  ) => void
  onBlur: (field: VacancyTextField) => void
}

export function VacancyGeneralFields({
  values,
  errors,
  onChange,
  onBlur,
}: VacancyGeneralFieldsProps) {
  const showEmploymentType =
    values.employmentType !== defaultEmploymentType ||
    Boolean(errors.employmentType)

  return (
    <>
      <div className="vacancy-form-field vacancy-form-field-wide">
        <Label htmlFor="vacancy-title">{vacancyTextFields.title.label}</Label>
        <Input
          aria-describedby={errors.title ? "vacancy-title-error" : undefined}
          aria-invalid={Boolean(errors.title)}
          id="vacancy-title"
          maxLength={vacancyTextFields.title.maxLength}
          onBlur={() => onBlur("title")}
          onChange={(event) => onChange("title", event.target.value)}
          required
          value={values.title}
        />
        <VacancyFieldError field="vacancy-title" message={errors.title} />
      </div>

      {selectFields.map((field) => {
        const id = getVacancyFieldId(field)
        return (
          <div className="vacancy-form-field" key={field}>
            <Label htmlFor={id}>{vacancyTextFields[field].label}</Label>
            <VacancyOptionSelect
              error={errors[field]}
              field={field}
              onBlur={() => onBlur(field)}
              onChange={(value) => onChange(field, value)}
              value={values[field]}
            />
            <VacancyFieldError field={id} message={errors[field]} />
          </div>
        )
      })}

      {showEmploymentType && (
        <div className="vacancy-form-field">
          <Label htmlFor="vacancy-employment-type">
            {vacancyTextFields.employmentType.label}
          </Label>
          <VacancyOptionSelect
            error={errors.employmentType}
            field="employmentType"
            onBlur={() => onBlur("employmentType")}
            onChange={(value) => onChange("employmentType", value)}
            value={values.employmentType}
          />
          <VacancyFieldError
            field="vacancy-employment-type"
            message={errors.employmentType}
          />
        </div>
      )}
    </>
  )
}
