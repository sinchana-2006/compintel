import type { CompRow } from '../api';
import { CompBreakdownBar } from './CompBreakdownBar';
import { CompanyLink } from './Layout';
import { formatFullMoney, formatMoney } from '../utils';

type SortKey = 'totalComp' | 'baseSalary' | 'bonus' | 'stock' | 'level' | 'company' | 'location';

type Props = {
  rows: CompRow[];
  sortBy: SortKey;
  sortDir: 'asc' | 'desc';
  selected: Set<string>;
  onSort: (key: SortKey) => void;
  onToggleSelect: (id: string) => void;
};

function SortHeader({
  label,
  field,
  sortBy,
  sortDir,
  onSort
}: {
  label: string;
  field: SortKey;
  sortBy: SortKey;
  sortDir: 'asc' | 'desc';
  onSort: (k: SortKey) => void;
}) {
  const active = sortBy === field;
  return (
    <th onClick={() => onSort(field)}>
      {label}
      {active ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
    </th>
  );
}

export function SalaryTable({ rows, sortBy, sortDir, selected, onSort, onToggleSelect }: Props) {
  if (rows.length === 0) {
    return <div className="empty">No compensation entries match your filters.</div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th style={{ width: 40 }} />
            <SortHeader label="Company" field="company" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
            <th>Role</th>
            <SortHeader label="Level" field="level" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
            <SortHeader label="Location" field="location" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
            <SortHeader label="Total" field="totalComp" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
            <th>Structure</th>
            <th>Breakdown</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={selected.has(row.id) ? 'selected' : undefined}>
              <td>
                <input
                  type="checkbox"
                  checked={selected.has(row.id)}
                  onChange={() => onToggleSelect(row.id)}
                  aria-label={`Select ${row.company.name} ${row.level}`}
                />
              </td>
              <td>
                <CompanyLink slug={row.company.slug} name={row.company.name} />
              </td>
              <td>{row.role}</td>
              <td>
                <span className="level-badge">{row.level}</span>
              </td>
              <td>{row.location}</td>
              <td>
                <strong>{formatMoney(row.totalComp, row.currency)}</strong>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                  {formatFullMoney(row.totalComp, row.currency)}
                </div>
              </td>
              <td style={{ fontSize: '0.8rem', color: 'var(--muted)', maxWidth: 140 }}>{row.compensationStructure}</td>
              <td style={{ minWidth: 100 }}>
                <CompBreakdownBar row={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
