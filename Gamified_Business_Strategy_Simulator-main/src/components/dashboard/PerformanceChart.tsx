import type { Database } from '../../lib/database.types';

type BusinessMetrics = Database['public']['Tables']['business_metrics']['Row'];

interface PerformanceChartProps {
  metrics: BusinessMetrics[];
}

export function PerformanceChart({ metrics }: PerformanceChartProps) {
  if (metrics.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance History</h3>
        <p className="text-gray-600">No data yet. Complete your first round to see results.</p>
      </div>
    );
  }

  const maxProfit = Math.max(...metrics.map((m) => Math.abs(m.profit)));
  const maxRevenue = Math.max(...metrics.map((m) => m.revenue));

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Performance</h3>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Revenue Trend</span>
            <span className="text-xs text-gray-500">${maxRevenue.toLocaleString()} max</span>
          </div>
          <div className="flex items-end gap-1 h-32 border-b border-gray-200">
            {metrics.map((metric, index) => {
              const height = (metric.revenue / maxRevenue) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col justify-end group relative">
                  <div
                    className="bg-blue-500 hover:bg-blue-600 transition-all rounded-t"
                    style={{ height: `${height}%` }}
                  ></div>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    Round {metric.round_number}: ${metric.revenue.toLocaleString()}
                  </div>
                  <span className="text-xs text-gray-500 text-center mt-1">R{metric.round_number}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Profit Trend</span>
            <span className="text-xs text-gray-500">${maxProfit.toLocaleString()} max</span>
          </div>
          <div className="flex items-center gap-1 h-32 border-b border-gray-200">
            {metrics.map((metric, index) => {
              const isPositive = metric.profit >= 0;
              const height = (Math.abs(metric.profit) / maxProfit) * 50;
              return (
                <div key={index} className="flex-1 flex flex-col items-center justify-center group relative">
                  <div
                    className={`${
                      isPositive ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                    } transition-all rounded`}
                    style={{
                      height: `${height}%`,
                      marginTop: isPositive ? 'auto' : '0',
                      marginBottom: isPositive ? '0' : 'auto',
                    }}
                  ></div>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    Round {metric.round_number}: ${metric.profit.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
