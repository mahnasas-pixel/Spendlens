import { useMemo } from 'react';
import { useSpendContext } from '../context/SpendContext';
import KPICard from '../components/KPICard';
import TransactionTable from '../components/TransactionTable';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const PIE_COLORS = ['#32533b', '#4a6b52', '#566158', '#5b4647', '#745e5e', '#727972', '#45664d', '#3e4940'];

export default function DashboardPage({ onNavigate }) {
  const { transactions } = useSpendContext();

  const metrics = useMemo(() => {
    if (!transactions.length) return null;

    let totalSpend = 0;
    let anomalyCount = 0;
    const categoryTotals = {};

    transactions.forEach(tx => {
      const amt = Math.abs(Number(tx.amount));
      totalSpend += amt;
      if (tx.is_anomaly) anomalyCount++;
      const cat = tx.predicted_category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
    });

    const pieData = Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      total: totalSpend.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      count: transactions.length,
      anomalies: anomalyCount,
      pieData
    };
  }, [transactions]);

  if (!metrics) return null;

  return (
    <div className="animate-fade-in-up">
      {/* Quick Stats Row — 1px Grid Layout */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-grid-gap bg-primary/20 border border-primary/20 mb-stack-lg">
        <KPICard
          label="Total Spend"
          value={metrics.total}
          subtitle={`${metrics.count} transactions`}
          icon="payments"
        />
        <KPICard
          label="Active Models"
          value="5"
          subtitle="All pipelines healthy"
          icon="model_training"
        />
        <KPICard
          label="Anomalies Found"
          value={metrics.anomalies}
          subtitle={metrics.anomalies > 0 ? 'Requires review →' : 'All clear'}
          icon="shield"
          variant={metrics.anomalies > 0 ? 'error' : 'default'}
          onClick={metrics.anomalies > 0 && onNavigate ? () => onNavigate('anomalies') : undefined}
        />
      </section>

      {/* Main Asymmetric Layout */}
      <div className="flex flex-col lg:flex-row gap-grid-gap bg-primary/20 border border-primary/20">
        {/* Primary Column: Recent Transactions */}
        <div className="flex-[2] bg-background">
          <div className="p-padding-container border-b border-primary/20 flex justify-between items-center bg-surface-container-lowest">
            <h3 className="font-headline text-[24px] leading-[1.3] font-medium text-primary m-0">Recent Transactions</h3>
            <span className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-primary hover:underline cursor-pointer">
              View All
            </span>
          </div>
          <div className="bg-surface-container-lowest">
            <TransactionTable transactions={transactions.slice(0, 8)} />
          </div>
        </div>

        {/* Secondary Column: Category Breakdown */}
        <div className="flex-1 bg-surface-container-low min-w-[300px]">
          <div className="p-padding-container border-b border-primary/20 bg-surface-container-low">
            <h3 className="font-headline text-[24px] leading-[1.3] font-medium text-primary m-0">Spend by Category</h3>
          </div>
          <div className="p-padding-container">
            <p className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-outline mb-4">AI-classified distribution</p>
            <div className="w-full h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {metrics.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`₹${value.toLocaleString()}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: '#f2eee4',
                      borderColor: '#c2c8c0',
                      borderRadius: '4px',
                      color: '#1c1c16',
                      fontFamily: 'DM Sans',
                      fontSize: '13px',
                    }}
                    itemStyle={{ color: '#1c1c16' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              {metrics.pieData.slice(0, 8).map((entry, idx) => (
                <div key={entry.name} className="flex items-center text-[13px] text-on-surface-variant font-body">
                  <span
                    className="w-3 h-3 rounded-full mr-2 shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  ></span>
                  <span className="truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
