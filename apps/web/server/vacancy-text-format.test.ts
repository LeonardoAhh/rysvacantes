// Run: node --test server/vacancy-text-format.test.ts
import assert from "node:assert/strict"
import { test } from "node:test"
import {
  fixShoutedTitle,
  formatSalaryText,
  formattedSalaryPattern,
} from "../src/features/vacancies/vacancy-text-format.ts"

test("all-caps titles become title case and keep codes", () => {
  assert.equal(
    fixShoutedTitle("OPERADOR DE ACABADOS GP12"),
    "Operador de Acabados GP12"
  )
  assert.equal(fixShoutedTitle("TÉCNICO EN MOLDES"), "Técnico en Moldes")
  assert.equal(fixShoutedTitle("Técnico de Moldes"), "Técnico de Moldes")
  assert.equal(fixShoutedTitle("CNC"), "CNC")
})

test("salaries are formatted as one amount or a range", () => {
  assert.equal(formatSalaryText("8500"), "$8,500")
  assert.equal(formatSalaryText("$8,500"), "$8,500")
  assert.equal(formatSalaryText("$8.500"), "$8,500")
  assert.equal(formatSalaryText("9500 - 8500"), "$8,500 a $9,500")
  assert.equal(formatSalaryText("$8,500 a $9,500 MXN"), "$8,500 a $9,500")
  assert.equal(formatSalaryText("$2,450.5"), "$2,450.50")
  assert.equal(formatSalaryText("$8500 aprox"), null)
  assert.equal(formatSalaryText("$"), null)
  assert.equal(formatSalaryText("1 2 3"), null)
  for (const sample of ["$8,500", "$8,500 a $9,500", "$2,450.50"]) {
    assert.match(sample, formattedSalaryPattern)
  }
})
