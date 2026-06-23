/**
 * ============================================================================
 *  TEXCULATOR Input Validation Utilities
 * ============================================================================
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export function validatePositiveNumber(value: string, fieldName?: string): ValidationResult {
  const num = parseFloat(value);
  const name = fieldName ?? "This value";
  if (value === "" || isNaN(num)) {
    return { isValid: false, error: `${name} is required.` };
  }
  if (num <= 0) {
    return { isValid: false, error: `${name} must be greater than 0.` };
  }
  if (!isFinite(num)) {
    return { isValid: false, error: `${name} must be a finite number.` };
  }
  return { isValid: true };
}

export function validateNonNegativeNumber(value: string, fieldName?: string): ValidationResult {
  const num = parseFloat(value);
  const name = fieldName ?? "This value";
  if (value === "" || isNaN(num)) {
    return { isValid: false, error: `${name} is required.` };
  }
  if (num < 0) {
    return { isValid: false, error: `${name} cannot be negative.` };
  }
  return { isValid: true };
}

export function validatePercentage(value: string, fieldName?: string, min = 0, max = 100): ValidationResult {
  const num = parseFloat(value);
  const name = fieldName ?? "This value";
  if (value === "" || isNaN(num)) {
    return { isValid: false, error: `${name} is required.` };
  }
  if (num < min) {
    return { isValid: false, error: `${name} must be at least ${min}.` };
  }
  if (num > max) {
    return { isValid: false, error: `${name} must be at most ${max}.` };
  }
  return { isValid: true };
}

export function validateEfficiency(value: string): ValidationResult {
  return validatePercentage(value, "Cutting Efficiency", 1, 100);
}

export function validateNonEmpty(value: string, fieldName?: string): ValidationResult {
  const name = fieldName ?? "This field";
  if (!value || value.trim() === "") {
    return { isValid: false, error: `${name} is required.` };
  }
  return { isValid: true };
}

export interface TableRowValidation {
  rowValid: boolean;
  errors: Record<string, string>;
}

export function validateSizeRow(row: { size: string; ratio: string; consumptionPerPiece: string }): TableRowValidation {
  const errors: Record<string, string> = {};
  if (!row.size || row.size.trim() === "") {
    errors.size = "Size name required.";
  }
  const ratioNum = parseFloat(row.ratio);
  if (row.ratio === "" || isNaN(ratioNum) || ratioNum < 0) {
    errors.ratio = "Ratio must be ≥ 0.";
  }
  const consNum = parseFloat(row.consumptionPerPiece);
  if (row.consumptionPerPiece === "" || isNaN(consNum) || consNum <= 0) {
    errors.consumptionPerPiece = "Consumption must be > 0.";
  }
  return { rowValid: Object.keys(errors).length === 0, errors };
}

export function safeParseFloat(value: string | undefined | null): number {
  if (value == null) return 0;
  const num = parseFloat(value);
  return isNaN(num) || !isFinite(num) ? 0 : num;
}

export function isValidResult(value: number): boolean {
  return isFinite(value) && !isNaN(value) && value >= 0;
}

export function safeFormat(value: number, decimals = 2): string {
  if (!isValidResult(value)) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}
