import { useMemo } from 'react';
import { useSpendContext } from '../context/SpendContext';
import TransactionTable from '../components/TransactionTable';

export default function AnomaliesPage() {
  const { transactions } = useSpendContext();

  const metrics = useMemo(() => {
    if (!transactions.length) return null;

    const anomalies = transactions.filter(tx => tx.is_anomaly);
    const sorted = [...anomalies].sort((a, b) => b.anomaly_score - a.anomaly_score);

    return {
      total: transactions.length,
      anomalyCount: anomalies.length,
      percentage: ((anomalies.length / transactions.length) * 100).toFixed(1),
      severeAnomalies: sorted.filter(tx => tx.anomaly_score > 0.8).length,
      anomalousTxs: sorted
    };
  }, [transactions]);

  if (!metrics) return null;

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="mb-stack-lg">
        <h1 className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-primary mb-2">
          Anomaly Detection
        </h1>
        <p className="font-body text-[18px] leading-[1.6] font-light text-on-surface-variant">
          Powered by Isolation Forest ML Algorithm
        </p>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-grid-gap bg-primary/20 border border-primary/20 mb-stack-lg">
        {/* System Status */}
        <div className={`bg-surface-container-lowest p-stack-md flex flex-col justify-between h-32 border-l-4 ${metrics.anomalyCount > 0 ? 'border-l-error' : 'border-l-primary'}`}>
          <div className="flex items-center justify-between">
            <span className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-on-surface-variant uppercase">System Status</span>
            <span className={`material-symbols-outlined ${metrics.anomalyCount > 0 ? 'text-error' : 'text-primary'}`}>
              {metrics.anomalyCount > 0 ? 'shield' : 'verified_user'}
            </span>
          </div>
          <div>
            <span className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-primary">{metrics.anomalyCount}</span>
            <span className="font-body text-[16px] leading-[1.5] font-light text-on-surface-variant ml-2">flags found</span>
          </div>
        </div>

        {/* Critical Severity */}
        <div className="bg-surface-container-lowest p-stack-md flex flex-col justify-between h-32">
          <span className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-on-surface-variant uppercase">Critical (Score &gt; 0.8)</span>
          <div className="flex items-end justify-between">
            <span className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-tertiary">{metrics.severeAnomalies}</span>
            <span className="font-body text-[16px] leading-[1.5] font-light text-error">Immediate review</span>
          </div>
        </div>

        {/* Total Processed */}
        <div className="bg-surface-container-lowest p-stack-md flex flex-col justify-between h-32">
          <span className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-on-surface-variant uppercase">Total Processed</span>
          <div className="flex items-end justify-between">
            <span className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-primary">{metrics.total}</span>
            <span className="font-body text-[16px] leading-[1.5] font-light text-outline">{metrics.percentage}% flagged</span>
          </div>
        </div>
      </section>

      {/* Flagged Transactions Table */}
      <div className="bg-primary/20 border border-primary/20">
        <div className="p-padding-container border-b border-primary/20 flex items-center gap-3 bg-surface-container-lowest">
          <span className="material-symbols-outlined text-error">warning</span>
          <h3 className="font-headline text-[24px] leading-[1.3] font-medium text-primary m-0">Flagged Transactions</h3>
        </div>
        <div className="bg-surface-container-lowest">
          {metrics.anomalousTxs.length > 0 ? (
            <TransactionTable transactions={metrics.anomalousTxs} highlightAnomalies={true} />
          ) : (
            <div className="text-center py-16 text-on-surface-variant">
              <span className="material-symbols-outlined text-[48px] text-primary/30 mb-4 block">verified_user</span>
              <p className="font-body text-[18px] leading-[1.6] font-light">No anomalous behaviour detected in this period.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
