import { useState, useMemo } from 'react';

export default function TransactionTable({ transactions, highlightAnomalies = false }) {
  const [sortField, setSortField] = useState('date');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedData = useMemo(() => {
    return [...transactions].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'amount' || sortField === 'anomaly_score') {
        valA = Number(valA || 0);
        valB = Number(valB || 0);
      } else {
        valA = String(valA || '').toLowerCase();
        valB = String(valB || '').toLowerCase();
      }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [transactions, sortField, sortAsc]);

  if (!transactions || transactions.length === 0) {
    return (
      <div className="p-8 text-center text-on-surface-variant font-body text-[16px] leading-[1.5] font-light">
        No transactions available.
      </div>
    );
  }

  const columns = ['date', 'description', 'amount', 'predicted_category', 'cluster_label']
    .filter(key => {
      if (key === 'predicted_category' && !transactions[0]?.predicted_category) return false;
      if (key === 'cluster_label' && !transactions[0]?.cluster_label) return false;
      return true;
    });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-primary/20">
            {columns.map((key) => {
              const label = key.replace(/_/g, ' ').toUpperCase();
              return (
                <th
                  key={key}
                  className="px-padding-container py-3 font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-on-surface-variant uppercase cursor-pointer hover:text-on-surface transition-colors"
                  onClick={() => handleSort(key)}
                >
                  <div className="flex items-center gap-2">
                    {label}
                    <span className={`material-symbols-outlined text-[14px] ${sortField === key ? 'text-primary' : 'text-outline-variant'}`}>
                      unfold_more
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((tx, i) => {
            const isFlagged = highlightAnomalies && tx.is_anomaly;

            return (
              <tr
                key={i}
                className={`border-b border-primary/10 transition-colors font-body text-[16px] leading-[1.5] font-light hover:bg-surface-container-low
                  ${isFlagged ? 'bg-error-container/30 border-l-4 border-l-error' : 'border-l-4 border-l-transparent'}`}
              >
                <td className="px-padding-container py-3 whitespace-nowrap text-on-surface-variant">{tx.date}</td>
                <td className="px-padding-container py-3">
                  <div className="flex items-center gap-2">
                    {isFlagged && <span className="material-symbols-outlined text-[16px] text-error">warning</span>}
                    <span className={isFlagged ? 'text-error font-medium' : 'text-on-surface'}>
                      {tx.description}
                    </span>
                  </div>
                </td>
                <td className="px-padding-container py-3 text-on-surface-variant tabular-nums">
                  ₹{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>

                {tx.predicted_category !== undefined && (
                  <td className="px-padding-container py-3">
                    <span className="px-2.5 py-1 rounded text-[13px] font-medium bg-secondary-container text-on-secondary-container border border-primary/20">
                      {tx.predicted_category}
                    </span>
                  </td>
                )}

                {tx.cluster_label !== undefined && (
                  <td className="px-padding-container py-3 whitespace-nowrap text-on-surface-variant text-[13px]">
                    {tx.cluster_label}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
