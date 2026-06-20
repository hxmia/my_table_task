import { useState, useCallback } from 'react';

type DataType = '' | 'BOOL' | 'INT';

interface Row {
  id: string;
  index: number;
  name: string;
  dataType: DataType;
  defaultValue: string;
  comment: string;
}

const makeRow = (index: number, partial: Partial<Omit<Row, 'id' | 'index'>> = {}): Row => ({
  id: crypto.randomUUID(),
  index,
  name: '',
  dataType: '' as DataType,
  defaultValue: '',
  comment: '',
  ...partial,
});

/* ── Editable cell ─────────────────────────────────────────── */
type OnCommit = (value: string) => boolean | void;

interface EditableCellProps {
  value: string;
  placeholder?: string;
  onCommit: OnCommit;
  isSelect?: boolean;
  options?: string[];
  error?: string;
}

const EditableCell = ({
  value,
  placeholder = '—',
  onCommit,
  isSelect,
  options,
  error,
}: EditableCellProps) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const startEdit = () => {
    setDraft(value);
    setEditing(true);
  };

  const handleCommit = (val: string) => {
    const ok = onCommit(val);
    if (ok === false) {
      // Validation failed: revert draft to original value, keep editing open
      setDraft(value);
      return;
    }
    setEditing(false);
  };

  const cancelEdit = () => {
    setDraft(value);
    setEditing(false);
  };

  if (editing) {
    if (isSelect && options) {
      return (
        <select
          autoFocus
          className="w-full h-full px-1 border-none outline-none bg-white text-xs"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => handleCommit(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCommit(draft);
            if (e.key === 'Escape') cancelEdit();
          }}
        >
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }
    return (
      <div className="relative">
        <input
          autoFocus
          className={`w-full h-full px-1 border-none outline-none bg-white text-xs ${
            error ? 'ring-1 ring-red-500' : ''
          }`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => handleCommit(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCommit(draft);
            if (e.key === 'Escape') cancelEdit();
          }}
        />
        {error && (
          <div className="absolute left-0 top-full mt-0.5 z-10 px-1.5 py-0.5 bg-red-50 border border-red-300 text-red-600 text-[10px] rounded whitespace-nowrap">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`w-full truncate text-xs px-1 cursor-text min-h-[24px] flex items-center ${
        error ? 'text-red-600 font-medium' : 'text-gray-800'
      }`}
      onDoubleClick={startEdit}
      title={value}
    >
      {value !== '' ? value : <span className="text-gray-300 italic">{placeholder}</span>}
    </div>
  );
};

/* ── Toolbar ──────────────────────────────────────────────── */
const Toolbar = ({
  selectedCount,
  onAddRow,
  onDeleteSelected,
}: {
  selectedCount: number;
  onAddRow: () => void;
  onDeleteSelected: () => void;
}) => (
  <div className="flex items-center gap-2 px-2 py-1.5 bg-[#E8E8E8] border-b border-[#C0C0C0]">
    <button
      onClick={onAddRow}
      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0050AA] hover:bg-[#004090] text-white text-xs font-medium rounded transition-colors"
    >
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      Add Row
    </button>
    <button
      onClick={onDeleteSelected}
      disabled={selectedCount === 0}
      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#C0C0C0] hover:bg-[#B0B0B0] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium rounded transition-colors"
    >
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
      </svg>
      Delete Row
      {selectedCount > 0 && (
        <span className="bg-white/20 px-1 rounded text-[10px]">{selectedCount}</span>
      )}
    </button>
  </div>
);

/* ── Main table ─────────────────────────────────────────────── */
export const VariableTable = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [nameErrors, setNameErrors] = useState<Map<string, string>>(new Map());
  const [defaultValueErrors, setDefaultValueErrors] = useState<Map<string, string>>(new Map());

  const addRow = useCallback(() => {
    const maxIndex = rows.reduce<number>((m, r) => Math.max(m, r.index), 0);
    const newRow = makeRow(maxIndex + 1);
    setRows((prev) => [...prev, newRow]);
  }, [rows]);

  const deleteSelected = useCallback(() => {
    if (selectedIds.size === 0) return;
    setRows((prev) => {
      const remaining = prev.filter((r) => !selectedIds.has(r.id));
      return remaining.map((r, i) => ({ ...r, index: i + 1 }));
    });
    setSelectedIds(new Set());
    setNameErrors(new Map());
    setDefaultValueErrors(new Map());
  }, [selectedIds]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === rows.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(rows.map((r) => r.id)));
    }
  };

  const updateCell = (id: string, field: keyof Row, value: string) => {
    if (field === 'name') {
      if (value.trim() === '') {
        setNameErrors((prev) => {
          const next = new Map(prev);
          next.set(id, 'Name cannot be empty');
          return next;
        });
        return false;
      }
      const isDuplicate = rows.some(
        (r) => r.id !== id && r.name.toLowerCase() === value.trim().toLowerCase()
      );
      if (isDuplicate) {
        setNameErrors((prev) => {
          const next = new Map(prev);
          next.set(id, 'Name already exists');
          return next;
        });
        return false;
      }
      setNameErrors((prev) => {
        const next = new Map(prev);
        next.delete(id);
        return next;
      });
    }

    if (field === 'defaultValue') {
      const row = rows.find((r) => r.id === id);
      if (row?.dataType === 'BOOL') {
        const normalized = value.trim().toUpperCase();
        if (normalized !== 'TRUE' && normalized !== 'FALSE') {
          setDefaultValueErrors((prev) => {
            const next = new Map(prev);
            next.set(id, 'Only TRUE / FALSE accepted');
            return next;
          });
          return false;
        }
        setDefaultValueErrors((prev) => {
          const next = new Map(prev);
          next.delete(id);
          return next;
        });
      } else if (row?.dataType === 'INT') {
        const trimmed = value.trim();
        if (trimmed === '' || !/^-?\d+$/.test(trimmed)) {
          setDefaultValueErrors((prev) => {
            const next = new Map(prev);
            next.set(id, 'Must be an integer between -2147483648 and 2147483647');
            return next;
          });
          return false;
        }
        const num = Number(trimmed);
        if (!Number.isInteger(num) || num < -2147483648 || num > 2147483647) {
          setDefaultValueErrors((prev) => {
            const next = new Map(prev);
            next.set(id, 'Must be an integer between -2147483648 and 2147483647');
            return next;
          });
          return false;
        }
        setDefaultValueErrors((prev) => {
          const next = new Map(prev);
          next.delete(id);
          return next;
        });
      }
    }

    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        let updated = { ...r, [field]: value };
        if (field === 'dataType') {
          updated.defaultValue = value === 'BOOL' ? 'TRUE' : value === 'INT' ? '0' : '';
        }
        if (field === 'defaultValue' && r.dataType === 'BOOL') {
          updated.defaultValue = value.trim().toUpperCase();
        }
        return updated;
      })
    );
  };

  const allSelected = rows.length > 0 && selectedIds.size === rows.length;

  return (
    <div className="flex flex-col h-full bg-white">
      <Toolbar
        selectedCount={selectedIds.size}
        onAddRow={addRow}
        onDeleteSelected={deleteSelected}
      />

      {/* Column header */}
      <div className="flex bg-[#E8E8E8] border-b-2 border-[#00467F] text-xs font-semibold text-gray-700 select-none flex-shrink-0">
        <div className="w-8 px-1 py-1 border-r border-[#C0C0C0] flex items-center justify-center">
          <input
            type="checkbox"
            className="accent-[#00467F] w-3.5 h-3.5 cursor-pointer"
            checked={allSelected}
            onChange={toggleAll}
          />
        </div>
        <div className="w-10 px-1 py-2 text-center border-r border-[#C0C0C0]">#</div>
        <div className="flex-1 px-2 py-2 border-r border-[#C0C0C0]">Name</div>
        <div className="w-28 px-2 py-2 border-r border-[#C0C0C0]">Datatype</div>
        <div className="w-32 px-2 py-2 border-r border-[#C0C0C0]">Default Value</div>
        <div className="flex-1 px-2 py-2">Comment</div>
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-auto">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-gray-400 select-none">
            <svg className="w-12 h-12 mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
              />
            </svg>
            <p className="text-sm italic">No data</p>
            <p className="text-xs mt-1">Click the "Add Row" button above to create a new variable</p>
          </div>
        ) : (
          rows.map((row, idx) => {
            const isSelected = selectedIds.has(row.id);
            return (
              <div
                key={row.id}
                className={`flex items-center text-xs border-b border-[#E8E8E8] min-h-[36px] ${
                  isSelected ? 'bg-[#CCE0F4]' : idx % 2 === 0 ? 'bg-white' : 'bg-[#F7F7F7]'
                } hover:bg-[#E4EFFA]`}
              >
                {/* Checkbox */}
                <div className="w-8 px-1 flex items-center justify-center border-r border-[#E8E8E8]">
                  <input
                    type="checkbox"
                    className="accent-[#00467F] w-3.5 h-3.5 cursor-pointer"
                    checked={isSelected}
                    onChange={() => toggleSelect(row.id)}
                  />
                </div>

                {/* Index */}
                <div className="w-10 px-1 text-center text-gray-400 select-none border-r border-[#E8E8E8]">
                  {row.index}
                </div>

                {/* Name */}
                <div className="flex-1 px-1 border-r border-[#E8E8E8] min-w-0">
                  <EditableCell
                    value={row.name}
                    placeholder="Double-click to edit"
                    onCommit={(v) => updateCell(row.id, 'name', v)}
                    error={nameErrors.get(row.id)}
                  />
                </div>

                {/* DataType */}
                <div className="w-28 px-1 border-r border-[#E8E8E8]">
                  <EditableCell
                    value={row.dataType}
                    onCommit={(v) => updateCell(row.id, 'dataType', v)}
                    isSelect
                    options={['', 'BOOL', 'INT']}
                  />
                </div>

                {/* DefaultValue */}
                <div className="w-32 px-1 border-r border-[#E8E8E8]">
                  <EditableCell
                    value={row.defaultValue}
                    placeholder="—"
                    onCommit={(v) => updateCell(row.id, 'defaultValue', v)}
                    error={defaultValueErrors.get(row.id)}
                  />
                </div>

                {/* Comment */}
                <div className="flex-1 px-1 min-w-0">
                  <EditableCell
                    value={row.comment}
                    placeholder="—"
                    onCommit={(v) => updateCell(row.id, 'comment', v)}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center gap-4 px-3 py-1.5 bg-[#E8E8E8] border-t border-[#C0C0C0] text-[11px] text-gray-500 flex-shrink-0">
        <span>Total <strong>{rows.length}</strong> rows</span>
        <span>Selected <strong>{selectedIds.size}</strong> rows</span>
      </div>
    </div>
  );
};
