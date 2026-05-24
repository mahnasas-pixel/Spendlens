import { useSpendContext } from '../context/SpendContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ComposedChart, Area } from 'recharts';

export default function ForecastPage() {
  const { forecastData } = useSpendContext();

  if (!forecastData || (!forecastData.actual && !forecastData.forecast)) {
    return (
      <div className="animate-fade-in-up flex flex-col items-center justify-center py-20 text-on-surface-variant">
        <span className="material-symbols-outlined text-[48px] text-primary/30 mb-4">query_stats</span>
        <p className="font-body text-[18px] leading-[1.6] font-light">No forecast data available.</p>
        <p className="font-body text-[13px] tracking-[0.05em] font-medium text-outline mt-2">Please upload a CSV with at least 4 valid days of spending.</p>
      </div>
    );
  }

  // Combine actual and forecasted data for a continuous timeline
  const combinedData = [
    ...forecastData.actual.map(d => ({
      date: d.date,
      actual: d.amount,
      predicted: null,
      lowerBound: null,
      upperBound: null
    })),
    ...forecastData.forecast.map(d => ({
      date: d.date,
      actual: null,
      predicted: d.yhat,
      lowerBound: d.yhat_lower,
      upperBound: d.yhat_upper,
      boundRange: [d.yhat_lower, d.yhat_upper]
    }))
  ];

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="mb-stack-lg">
        <h1 className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-primary mb-2">
          30-Day Forecast
        </h1>
        <p className="font-body text-[18px] leading-[1.6] font-light text-on-surface-variant">
          Powered by Exponential Smoothing
        </p>
      </div>

      {/* Chart Container */}
      <div className="bg-primary/20 border border-primary/20">
        <div className="p-padding-container border-b border-primary/20 flex items-center justify-between bg-surface-container-lowest">
          <h3 className="font-headline text-[24px] leading-[1.3] font-medium text-primary m-0">Predicted Daily Spend</h3>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-primary"></div>
              <span className="font-body text-[13px] tracking-[0.05em] font-medium text-on-surface-variant">Historical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-tertiary border-dashed"></div>
              <span className="font-body text-[13px] tracking-[0.05em] font-medium text-on-surface-variant">Forecast</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-padding-container" style={{ minHeight: '480px' }}>
          <ResponsiveContainer width="100%" height={460}>
            <ComposedChart data={combinedData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c2c8c0" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#727972"
                tick={{ fill: '#424842', fontFamily: 'DM Sans', fontSize: 12 }}
                tickMargin={10}
                minTickGap={30}
              />
              <YAxis
                stroke="#727972"
                tick={{ fill: '#424842', fontFamily: 'DM Sans', fontSize: 12 }}
                tickFormatter={(val) => `₹${val}`}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#f2eee4',
                  borderColor: '#c2c8c0',
                  borderRadius: '4px',
                  fontFamily: 'DM Sans',
                  fontSize: '13px',
                }}
                itemStyle={{ color: '#1c1c16' }}
                labelStyle={{ color: '#424842', marginBottom: '8px', fontFamily: 'DM Sans' }}
                formatter={(value, name) => {
                  if (name === 'boundRange') return null;
                  return [`₹${value}`, name.charAt(0).toUpperCase() + name.slice(1)];
                }}
              />

              {/* Historical Line */}
              <Line
                type="monotone"
                dataKey="actual"
                name="Historical Spend"
                stroke="#32533b"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#32533b' }}
                activeDot={{ r: 6 }}
              />

              {/* Confidence Interval Area */}
              <Area
                type="monotone"
                dataKey="boundRange"
                name="Confidence Interval"
                stroke="none"
                fill="#4a6b52"
                fillOpacity={0.12}
              />

              {/* Predicted Line */}
              <Line
                type="monotone"
                dataKey="predicted"
                name="Forecast"
                stroke="#5b4647"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                dot={{ r: 3, fill: '#5b4647' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
