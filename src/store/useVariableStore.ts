import { create } from 'zustand';
import { Variable, ValidationError, DataType } from '../types/variable';
import { validateVariable, getDefaultValueForType } from '../utils/validation';

const SEED_VARIABLES: Omit<Variable, 'id'>[] = [
  { index: 1, name: 'Start',   dataType: 'BOOL', defaultValue: 'TRUE',  comment: 'systemStart'    },
  { index: 2, name: 'Stop',    dataType: 'BOOL', defaultValue: 'TRUE',  comment: ''               },
  { index: 3, name: 'Count',   dataType: 'INT',  defaultValue: '123',   comment: 'count number'  },
];

function createVariable(partial: Partial<Variable> = {}): Variable {
  return {
    id: crypto.randomUUID(),
    index: 0,
    name: '',
    dataType: 'BOOL',
    defaultValue: '',
    comment: '',
    ...partial,
  };
}

function computeNextIndex(vars: Variable[]): number {
  if (vars.length === 0) return 1;
  return Math.max(...vars.map((v) => v.index)) + 1;
}

function buildVariablesWithIndices(vars: Variable[]): Variable[] {
  return vars.map((v, i) => ({ ...v, index: i + 1 }));
}

function rebuildErrors(errors: ValidationError[], remainingIds: Set<string>): ValidationError[] {
  return errors.filter((e) => remainingIds.has(e.rowId));
}

interface VariableStore {
  variables: Variable[];
  errors: ValidationError[];
  selectedIds: Set<string>;
  addVariable: () => void;
  deleteVariables: (ids: string[]) => void;
  updateVariable: (id: string, field: keyof Variable, value: string) => void;
  validateAll: () => void;
  clearRowErrors: (rowId: string) => void;
  setSelectedIds: (ids: Set<string>) => void;
}

export const useVariableStore = create<VariableStore>((set, get) => ({
  variables: buildVariablesWithIndices(
    SEED_VARIABLES.map((v) => createVariable(v))
  ),
  errors: [],
  selectedIds: new Set(),

  addVariable: () => {
    set((state) => {
      const nextIndex = computeNextIndex(state.variables);
      const newVar = createVariable({ index: nextIndex, defaultValue: 'TRUE' });
      return {
        variables: [...state.variables, newVar],
        selectedIds: new Set([...state.selectedIds, newVar.id]),
      };
    });
  },

  deleteVariables: (ids) => {
    set((state) => {
      if (state.variables.length <= 1 && ids.length >= 1) return state;
      const remaining = state.variables.filter((v) => !ids.includes(v.id));
      const rebuilt = buildVariablesWithIndices(remaining);
      const remainingIds = new Set(rebuilt.map((v) => v.id));
      return {
        variables: rebuilt,
        selectedIds: new Set(),
        errors: rebuildErrors(state.errors, remainingIds),
      };
    });
  },

  updateVariable: (id, field, value) => {
    set((state) => {
      const updated = state.variables.map((v) => {
        if (v.id !== id) return v;
        let next = { ...v, [field]: value };

        // When dataType changes, reset defaultValue to the new type's default
        if (field === 'dataType') {
          next.defaultValue = getDefaultValueForType(value as DataType);
        }

        return next;
      });

      const row = updated.find((v) => v.id === id);
      const rowErrors = row ? validateVariable(row, updated) : [];
      const otherErrors = state.errors.filter((e) => e.rowId !== id);

      return { variables: updated, errors: [...otherErrors, ...rowErrors] };
    });
  },

  validateAll: () => {
    const { variables } = get();
    const allErrors = variables.flatMap((v) => validateVariable(v, variables));
    set({ errors: allErrors });
  },

  clearRowErrors: (rowId) => {
    set((state) => ({
      errors: state.errors.filter((e) => e.rowId !== rowId),
    }));
  },

  setSelectedIds: (ids) => {
    set({ selectedIds: ids });
  },
}));
