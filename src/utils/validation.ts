import { Variable, ValidationError, DataType } from '../types/variable';

const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;

export function normalizeBoolValue(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (lower === 'true' || lower === '1') return 'TRUE';
  if (lower === 'false' || lower === '0') return 'FALSE';
  return raw;
}

export function getDefaultValueForType(dataType: DataType): string {
  return dataType === 'BOOL' ? 'TRUE' : '0';
}

export function validateVariable(
  variable: Variable,
  allVariables: Variable[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!variable.name.trim()) {
    errors.push({
      field: 'name',
      message: 'Name cannot be empty',
      rowId: variable.id,
    });
  } else {
    const trimmed = variable.name.trim();
    const lowerName = trimmed.toLowerCase();
    const duplicate = allVariables.find(
      (v) => v.name.trim().toLowerCase() === lowerName && v.id !== variable.id
    );
    if (duplicate) {
      errors.push({
        field: 'name',
        message: 'Name already exists',
        rowId: variable.id,
      });
    }
  }

  if (variable.defaultValue.trim() !== '') {
    if (variable.dataType === 'BOOL') {
      const lower = variable.defaultValue.trim().toLowerCase();
      if (!['true', 'false', '0', '1'].includes(lower)) {
        errors.push({
          field: 'defaultValue',
          message: 'Invalid BOOL value',
          rowId: variable.id,
        });
      }
    } else if (variable.dataType === 'INT') {
      const num = Number(variable.defaultValue.trim());
      if (isNaN(num) || !Number.isInteger(num)) {
        errors.push({
          field: 'defaultValue',
          message: 'INT must be an integer',
          rowId: variable.id,
        });
      } else if (num < INT32_MIN || num > INT32_MAX) {
        errors.push({
          field: 'defaultValue',
          message: 'Out of INT32 range',
          rowId: variable.id,
        });
      }
    }
  }

  return errors;
}

export function hasErrors(
  errors: ValidationError[],
  rowId: string,
  field: keyof Variable
): ValidationError | undefined {
  return errors.find((e) => e.rowId === rowId && e.field === field);
}
