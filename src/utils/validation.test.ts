import { describe, it, expect } from 'vitest';
import {
  normalizeBoolValue,
  getDefaultValueForType,
  validateVariable,
  hasErrors,
} from './validation';
import { Variable } from '../types/variable';

const makeVar = (overrides: Partial<Variable> = {}): Variable => ({
  id: '1',
  index: 1,
  name: '',
  dataType: 'BOOL',
  defaultValue: '',
  comment: '',
  ...overrides,
});

/* ── normalizeBoolValue ───────────────────────────────────────── */
describe('normalizeBoolValue', () => {
  it('converts lowercase true variants to TRUE', () => {
    expect(normalizeBoolValue('true')).toBe('TRUE');
    expect(normalizeBoolValue('True')).toBe('TRUE');
    expect(normalizeBoolValue('TRUE')).toBe('TRUE');
  });

  it('converts numeric 1 to TRUE', () => {
    expect(normalizeBoolValue('1')).toBe('TRUE');
  });

  it('converts lowercase false variants to FALSE', () => {
    expect(normalizeBoolValue('false')).toBe('FALSE');
    expect(normalizeBoolValue('False')).toBe('FALSE');
    expect(normalizeBoolValue('FALSE')).toBe('FALSE');
  });

  it('converts numeric 0 to FALSE', () => {
    expect(normalizeBoolValue('0')).toBe('FALSE');
  });

  it('preserves invalid non-empty values unchanged', () => {
    expect(normalizeBoolValue('yes')).toBe('yes');
    expect(normalizeBoolValue('maybe')).toBe('maybe');
    expect(normalizeBoolValue('')).toBe('');
  });
});

/* ── getDefaultValueForType ──────────────────────────────────── */
describe('getDefaultValueForType', () => {
  it('BOOL returns TRUE', () => {
    expect(getDefaultValueForType('BOOL')).toBe('TRUE');
  });

  it('INT returns 0', () => {
    expect(getDefaultValueForType('INT')).toBe('0');
  });
});

/* ── validateVariable — name ─────────────────────────────────── */
describe('validateVariable — name', () => {
  it('AC1/AC4: empty name returns error "Name cannot be empty"', () => {
    const vars = [makeVar({ name: '' })];
    const errors = validateVariable(vars[0], vars);
    expect(errors.some((e) => e.field === 'name' && e.message === 'Name cannot be empty')).toBe(true);
  });

  it('AC4: duplicate name (exact) returns "Name already exists"', () => {
    const vars = [
      makeVar({ id: '1', name: 'counter' }),
      makeVar({ id: '2', name: 'counter' }),
    ];
    const errors = validateVariable(vars[1], vars);
    expect(errors.some((e) => e.field === 'name' && e.message === 'Name already exists')).toBe(true);
  });

  it('AC4: duplicate name (case-insensitive) returns "Name already exists"', () => {
    const vars = [
      makeVar({ id: '1', name: 'Counter' }),
      makeVar({ id: '2', name: 'COUNTER' }),
      makeVar({ id: '3', name: 'counter' }),
    ];
    const errors = validateVariable(vars[2], vars);
    expect(errors.some((e) => e.field === 'name' && e.message === 'Name already exists')).toBe(true);
  });

  it('name with only whitespace returns "Name cannot be empty"', () => {
    const vars = [makeVar({ name: '   ' })];
    const errors = validateVariable(vars[0], vars);
    expect(errors.some((e) => e.field === 'name' && e.message === 'Name cannot be empty')).toBe(true);
  });
});

/* ── validateVariable — BOOL defaultValue ────────────────────── */
describe('validateVariable — BOOL defaultValue', () => {
  it('AC6: TRUE/FALSE/true/false/0/1 are valid', () => {
    const valid = ['TRUE', 'FALSE', 'true', 'false', '0', '1', 'True', 'False'];
    valid.forEach((v) => {
      const vars = [makeVar({ name: 'b', dataType: 'BOOL', defaultValue: v })];
      expect(validateVariable(vars[0], vars)).toHaveLength(0);
    });
  });

  it('AC6: invalid BOOL value returns "Invalid BOOL value"', () => {
    ['yes', 'maybe', '2', 'TRUEEE', ''].forEach((v) => {
      if (v === '') return; // empty is always valid
      const vars = [makeVar({ name: 'b', dataType: 'BOOL', defaultValue: v })];
      const errors = validateVariable(vars[0], vars);
      expect(errors.some((e) => e.field === 'defaultValue' && e.message === 'Invalid BOOL value')).toBe(true);
    });
  });

  it('AC6: empty defaultValue is valid for BOOL', () => {
    const vars = [makeVar({ name: 'b', dataType: 'BOOL', defaultValue: '' })];
    expect(validateVariable(vars[0], vars)).toHaveLength(0);
  });
});

/* ── validateVariable — INT defaultValue ─────────────────────── */
describe('validateVariable — INT defaultValue', () => {
  it('AC7: valid integers are accepted', () => {
    const valid = ['0', '42', '-123', '2147483647', '-2147483648'];
    valid.forEach((v) => {
      const vars = [makeVar({ name: 'i', dataType: 'INT', defaultValue: v })];
      expect(validateVariable(vars[0], vars)).toHaveLength(0);
    });
  });

  it('AC7: decimal value returns "INT must be an integer"', () => {
    const vars = [makeVar({ name: 'i', dataType: 'INT', defaultValue: '3.14' })];
    const errors = validateVariable(vars[0], vars);
    expect(errors.some((e) => e.field === 'defaultValue' && e.message === 'INT must be an integer')).toBe(true);
  });

  it('AC7: out-of-range value returns "Out of INT32 range"', () => {
    const vars = [makeVar({ name: 'i', dataType: 'INT', defaultValue: '99999999999' })];
    const errors = validateVariable(vars[0], vars);
    expect(errors.some((e) => e.field === 'defaultValue' && e.message === 'Out of INT32 range')).toBe(true);
  });

  it('AC7: empty defaultValue is valid for INT', () => {
    const vars = [makeVar({ name: 'i', dataType: 'INT', defaultValue: '' })];
    expect(validateVariable(vars[0], vars)).toHaveLength(0);
  });
});

/* ── hasErrors ───────────────────────────────────────────────── */
describe('hasErrors', () => {
  it('returns the matching error', () => {
    const errors = [
      { field: 'name' as keyof import('../types/variable').Variable, message: 'Name cannot be empty', rowId: '1' },
      { field: 'name' as keyof import('../types/variable').Variable, message: 'Name already exists', rowId: '2' },
    ];
    expect(hasErrors(errors, '1', 'name')?.message).toBe('Name cannot be empty');
  });

  it('returns undefined when no match', () => {
    const errors = [{ field: 'name' as keyof import('../types/variable').Variable, message: 'Name cannot be empty', rowId: '1' }];
    expect(hasErrors(errors, '1', 'defaultValue')).toBeUndefined();
  });
});
