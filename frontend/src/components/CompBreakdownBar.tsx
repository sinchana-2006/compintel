import type { CompRow } from '../api';
import { formatFullMoney } from '../utils';

type Props = {
  row: Pick<CompRow, 'baseSalary' | 'bonus' | 'stock' | 'basePct' | 'bonusPct' | 'stockPct' | 'currency'>;
  showLegend?: boolean;
};

export function CompBreakdownBar({ row, showLegend }: Props) {
  return (
    <div>
      <div className="comp-bar" title={`Base ${row.basePct}% · Bonus ${row.bonusPct}% · Stock ${row.stockPct}%`}>
        {row.basePct > 0 && <div className="base" style={{ width: `${row.basePct}%` }} />}
        {row.bonusPct > 0 && <div className="bonus" style={{ width: `${row.bonusPct}%` }} />}
        {row.stockPct > 0 && <div className="stock" style={{ width: `${row.stockPct}%` }} />}
      </div>
      {showLegend && (
        <div className="breakdown-rows" style={{ marginTop: '0.75rem' }}>
          <div className="breakdown-row">
            <span>
              <span className="dot" style={{ background: '#5b8def' }} />
              Base
            </span>
            <span>{formatFullMoney(row.baseSalary, row.currency)}</span>
          </div>
          <div className="breakdown-row">
            <span>
              <span className="dot" style={{ background: '#34d399' }} />
              Bonus
            </span>
            <span>{formatFullMoney(row.bonus, row.currency)}</span>
          </div>
          <div className="breakdown-row">
            <span>
              <span className="dot" style={{ background: '#a78bfa' }} />
              Stock
            </span>
            <span>{formatFullMoney(row.stock, row.currency)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
