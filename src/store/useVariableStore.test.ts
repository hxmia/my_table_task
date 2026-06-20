import { describe, it, expect, beforeEach } from 'vitest';
import { useVariableStore } from './useVariableStore';

const getStore = () => useVariableStore.getState();

const resetStore = () => {
  useVariableStore.setState({
    variables: [
      { id: '1', index: 1, name: 'Start',  dataType: 'BOOL', defaultValue: 'TRUE',  comment: 'systemStart'   },
      { id: '2', index: 2, name: 'Stop',   dataType: 'BOOL', defaultValue: 'TRUE',  comment: ''              },
      { id: '3', index: 3, name: 'Count',  dataType: 'INT',  defaultValue: '123',   comment: 'count number' },
    ],
    errors: [],
    selectedIds: new Set(),
  });
};

describe('useVariableStore — AC1: initial state', () => {
  beforeEach(resetStore);

  it('starts with 3 seed variables', () => {
    resetStore();
    expect(getStore().variables).toHaveLength(3);
  });

  it('seed variables have correct indices', () => {
    resetStore();
    expect(getStore().variables.map((v) => v.index)).toEqual([1, 2, 3]);
  });

  it('seed variables have correct data', () => {
    resetStore();
    const vars = getStore().variables;
    expect(vars[0].name).toBe('Start');
    expect(vars[0].dataType).toBe('BOOL');
    expect(vars[0].defaultValue).toBe('TRUE');
    expect(vars[0].comment).toBe('systemStart');
  });
});

describe('useVariableStore — AC2: add variable', () => {
  beforeEach(resetStore);

  it('adds a new row at the end with max index + 1', () => {
    resetStore();
    getStore().addVariable();
    const vars = getStore().variables;
    expect(vars).toHaveLength(4);
    expect(vars[3].index).toBe(4);
  });

  it('new row has default values', () => {
    resetStore();
    getStore().addVariable();
    const newVar = getStore().variables[3];
    expect(newVar.name).toBe('');
    expect(newVar.dataType).toBe('BOOL');
    expect(newVar.defaultValue).toBe('TRUE');
    expect(newVar.comment).toBe('');
  });

  it('new row is selected after adding', () => {
    resetStore();
    getStore().addVariable();
    expect(getStore().selectedIds.has(getStore().variables[3].id)).toBe(true);
  });
});

describe('useVariableStore — AC3: delete variables', () => {
  beforeEach(resetStore);

  it('deletes selected rows', () => {
    resetStore();
    getStore().deleteVariables(['1', '2']);
    const vars = getStore().variables;
    expect(vars).toHaveLength(1);
    expect(vars[0].id).toBe('3');
  });

  it('remaining indices are renumbered sequentially', () => {
    resetStore();
    getStore().deleteVariables(['2']);
    const vars = getStore().variables;
    expect(vars.map((v) => v.index)).toEqual([1, 2]);
  });

  it('errors of deleted rows are removed', () => {
    resetStore();
    getStore().updateVariable('1', 'name', '');
    getStore().deleteVariables(['1']);
    expect(getStore().errors.filter((e) => e.rowId === '1')).toHaveLength(0);
  });

  it('selectedIds cleared after deletion', () => {
    resetStore();
    getStore().deleteVariables(['1']);
    expect(getStore().selectedIds.size).toBe(0);
  });
});

describe('useVariableStore — AC4: edit variable name', () => {
  beforeEach(resetStore);

  it('valid unique name saves without error', () => {
    resetStore();
    getStore().updateVariable('1', 'name', 'NewName');
    const errors = getStore().errors.filter((e) => e.field === 'name');
    expect(errors).toHaveLength(0);
  });

  it('empty name triggers "Name cannot be empty" error', () => {
    resetStore();
    getStore().updateVariable('1', 'name', '');
    const errors = getStore().errors.filter((e) => e.field === 'name');
    expect(errors.some((e) => e.message === 'Name cannot be empty')).toBe(true);
  });

  it('duplicate name (exact) triggers "Name already exists" error', () => {
    resetStore();
    getStore().updateVariable('2', 'name', 'Start');
    const errors = getStore().errors.filter((e) => e.field === 'name');
    expect(errors.some((e) => e.message === 'Name already exists')).toBe(true);
  });

  it('duplicate name (case-insensitive) triggers "Name already exists" error', () => {
    resetStore();
    getStore().updateVariable('2', 'name', 'start');
    const errors = getStore().errors.filter((e) => e.field === 'name');
    expect(errors.some((e) => e.message === 'Name already exists')).toBe(true);
  });
});

describe('useVariableStore — AC5: select data type', () => {
  beforeEach(resetStore);

  it('changing BOOL to INT resets defaultValue to 0', () => {
    resetStore();
    getStore().updateVariable('1', 'dataType', 'INT');
    expect(getStore().variables[0].defaultValue).toBe('0');
  });

  it('changing INT to BOOL resets defaultValue to TRUE', () => {
    resetStore();
    getStore().updateVariable('3', 'dataType', 'BOOL');
    expect(getStore().variables[2].defaultValue).toBe('TRUE');
  });

  it('switching to same type does not change defaultValue', () => {
    resetStore();
    getStore().updateVariable('1', 'dataType', 'BOOL');
    expect(getStore().variables[0].defaultValue).toBe('TRUE');
  });
});

describe('useVariableStore — AC6: edit BOOL defaultValue', () => {
  beforeEach(resetStore);

  it('TRUE/FALSE/0/1 are valid', () => {
    resetStore();
    ['TRUE', 'FALSE', 'true', 'false', '0', '1', 'True', 'False'].forEach((v) => {
      getStore().updateVariable('1', 'defaultValue', v);
      expect(getStore().errors.filter((e) => e.field === 'defaultValue')).toHaveLength(0);
    });
  });

  it('invalid BOOL value triggers error', () => {
    resetStore();
    getStore().updateVariable('1', 'defaultValue', 'yes');
    const errors = getStore().errors.filter((e) => e.field === 'defaultValue');
    expect(errors.some((e) => e.message === 'Invalid BOOL value')).toBe(true);
  });
});

describe('useVariableStore — AC7: edit INT defaultValue', () => {
  beforeEach(resetStore);

  it('valid integer is accepted', () => {
    resetStore();
    getStore().updateVariable('3', 'dataType', 'INT');
    getStore().updateVariable('3', 'defaultValue', '42');
    expect(getStore().errors.filter((e) => e.field === 'defaultValue')).toHaveLength(0);
  });

  it('decimal value triggers "INT must be an integer" error', () => {
    resetStore();
    getStore().updateVariable('3', 'dataType', 'INT');
    getStore().updateVariable('3', 'defaultValue', '3.14');
    const errors = getStore().errors.filter((e) => e.field === 'defaultValue');
    expect(errors.some((e) => e.message === 'INT must be an integer')).toBe(true);
  });

  it('out-of-range value triggers "Out of INT32 range" error', () => {
    resetStore();
    getStore().updateVariable('3', 'dataType', 'INT');
    getStore().updateVariable('3', 'defaultValue', '99999999999');
    const errors = getStore().errors.filter((e) => e.field === 'defaultValue');
    expect(errors.some((e) => e.message === 'Out of INT32 range')).toBe(true);
  });
});

describe('useVariableStore — AC8: edit comment', () => {
  beforeEach(resetStore);

  it('accepts any text including empty', () => {
    resetStore();
    getStore().updateVariable('1', 'comment', 'any text');
    expect(getStore().variables[0].comment).toBe('any text');
    getStore().updateVariable('1', 'comment', '');
    expect(getStore().variables[0].comment).toBe('');
  });
});

describe('useVariableStore — validateAll', () => {
  beforeEach(resetStore);

  it('validates all rows and collects errors', () => {
    resetStore();
    getStore().updateVariable('1', 'name', '');
    getStore().updateVariable('2', 'name', '');
    getStore().validateAll();
    const errors = getStore().errors;
    expect(errors.filter((e) => e.field === 'name')).toHaveLength(2);
  });
});

describe('useVariableStore — setSelectedIds', () => {
  beforeEach(resetStore);

  it('updates selectedIds', () => {
    resetStore();
    getStore().setSelectedIds(new Set(['1', '3']));
    const ids = getStore().selectedIds;
    expect(ids.has('1')).toBe(true);
    expect(ids.has('2')).toBe(false);
    expect(ids.has('3')).toBe(true);
  });
});
