import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  isVacancySalaryPeriod,
  vacancySalaryPeriodLabels,
  vacancySalaryPeriods,
  type VacancyFormValues,
} from "./vacancy-types"
import { VacancyBenefitsField } from "./vacancy-benefits-field"
import { VacancyFieldError } from "./vacancy-field-error"
import { VacancyOptionSelect } from "./vacancy-option-select"
import { formatVacancySalary, restDaysForWorkDays } from "./vacancy-options"
import { getVacancyFieldId } from "./vacancy-form-steps"
import {
  vacancyTextFields,
  type VacancyFormErrors,
} from "./vacancy-form-validation"

type CompensationField =
  | "shift"
  | "workSchedule"
  | "workDays"
  | "restDays"
  | "salary"
  | "salaryPeriod"
  | "benefits"

type VacancyDetailsFieldsProps = {
  values: VacancyFormValues
  onChange: <Key extends CompensationField>(
    field: Key,
    value: VacancyFormValues[Key]
  ) => void
  onBlur: (field: Exclude<CompensationField, "salaryPeriod">) => void
  errors: VacancyFormErrors
}

export function VacancyDetailsFields({
  values,
  onChange,
  onBlur,
  errors,
}: VacancyDetailsFieldsProps) {
  const derivedRestDays = restDaysForWorkDays(values.workDays)
  const showRestDaysSelect =
    !derivedRestDays ||
    values.restDays !== derivedRestDays ||
    Boolean(errors.restDays)

  return (
    <>
      {(["shift", "workSchedule", "workDays"] as const).map((field) => {
        const id = getVacancyFieldId(field)
        return (
          <div className="vacancy-form-field" key={field}>
            <Label htmlFor={id}>{vacancyTextFields[field].label}</Label>
            <VacancyOptionSelect
              describedBy={
                field === "workDays" && !showRestDaysSelect
                  ? "vacancy-rest-days-hint"
                  : undefined
              }
              error={errors[field]}
              field={field}
              onBlur={() => onBlur(field)}
              onChange={(value) => onChange(field, value)}
              value={values[field]}
            />
            {field === "workDays" && !showRestDaysSelect && derivedRestDays && (
              <p className="vacancy-field-hint" id="vacancy-rest-days-hint">
                Descanso automático: {derivedRestDays}
              </p>
            )}
            <VacancyFieldError field={id} message={errors[field]} />
          </div>
        )
      })}

      {showRestDaysSelect && (
        <div className="vacancy-form-field">
          <Label htmlFor="vacancy-rest-days">
            {vacancyTextFields.restDays.label}
          </Label>
          <VacancyOptionSelect
            error={errors.restDays}
            field="restDays"
            onBlur={() => onBlur("restDays")}
            onChange={(value) => onChange("restDays", value)}
            value={values.restDays}
          />
          <VacancyFieldError
            field="vacancy-rest-days"
            message={errors.restDays}
          />
        </div>
      )}

      <div className="vacancy-form-field">
        <Label htmlFor="vacancy-salary">Sueldo bruto</Label>
        <Input
          aria-describedby={errors.salary ? "vacancy-salary-error" : undefined}
          aria-invalid={Boolean(errors.salary)}
          id="vacancy-salary"
          inputMode="decimal"
          maxLength={vacancyTextFields.salary.maxLength}
          onBlur={() => onBlur("salary")}
          onChange={(event) =>
            onChange("salary", formatVacancySalary(event.target.value))
          }
          placeholder="$8,500"
          required
          value={values.salary}
        />
        <VacancyFieldError field="vacancy-salary" message={errors.salary} />
      </div>

      <div className="vacancy-form-field">
        <Label htmlFor="vacancy-salary-period">Período del sueldo</Label>
        <Select
          onValueChange={(value) => {
            if (isVacancySalaryPeriod(value)) {
              onChange("salaryPeriod", value)
            }
          }}
          value={values.salaryPeriod}
        >
          <SelectTrigger
            aria-describedby={
              errors.salaryPeriod ? "vacancy-salary-period-error" : undefined
            }
            aria-invalid={Boolean(errors.salaryPeriod)}
            id="vacancy-salary-period"
          >
            <SelectValue>
              {values.salaryPeriod
                ? vacancySalaryPeriodLabels[values.salaryPeriod]
                : "Selecciona un período"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Período del sueldo bruto</SelectLabel>
              {vacancySalaryPeriods.map((period) => (
                <SelectItem key={period} value={period}>
                  {vacancySalaryPeriodLabels[period]}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <VacancyFieldError
          field="vacancy-salary-period"
          message={errors.salaryPeriod}
        />
      </div>

      <VacancyBenefitsField
        error={errors.benefits}
        onBlur={() => onBlur("benefits")}
        onChange={(value) => onChange("benefits", value)}
        value={values.benefits}
      />
    </>
  )
}
