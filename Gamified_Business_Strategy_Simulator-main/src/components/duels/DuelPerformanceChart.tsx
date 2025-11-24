import type { Database } from '../../lib/database.types';

type DuelMetrics = Database['public']['Tables']['duel_metrics']['Row'];

interface DuelPerformanceChartProps {
  myMetrics: DuelMetrics[];
  opponentMetrics: DuelMetrics[];
}

export function DuelPerformanceChart({ myMetrics, opponentMetrics }: DuelPerformanceChartProps) {
  if (myMetrics.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance History</h3>
        <p className="text-gray-600">No data yet. Complete your first round to see results.</p>
      </div>
    );
  }

  const maxProfit = Math.max(
    ...myMetrics.map((m) => Math.abs(m.profit)),
    ...opponentMetrics.map((m) => Math.abs(m.profit))
  );
  const maxCapital = Math.max(
    ...myMetrics.map((m) => m.capital),
    ...opponentMetrics.map((m) => m.capital)
  );

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Capital Performance</h3>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Capital Trend</span>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-xs text-gray-600">You</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-xs text-gray-600">Opponent</span>
              </div>
            </div>
          </div>
          <div className="flex items-end gap-2 h-32 border-b border-gray-200">
            {myMetrics.map((metric, index) => {
              const myHeight = (metric.capital / maxCapital) * 100;
              const opponentMetric = opponentMetrics[index];
              const opponentHeight = opponentMetric ? (opponentMetric.capital / maxCapital) * 100 : 0;

              return (
                <div key={index} className="flex-1 flex gap-1 items-end">
                  <div className="flex-1 flex flex-col justify-end group relative">
                    <div
                      className="bg-green-500 hover:bg-green-600 transition-all rounded-t"
                      style={{ height: `${myHeight}%` }}
                    ></div>
                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      R{metric.round_number}: ${metric.capital.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col justify-end group relative">
                    <div
                      className="bg-blue-500 hover:bg-blue-600 transition-all rounded-t"
                      style={{ height: `${opponentHeight}%` }}
                    ></div>
                    {opponentMetric && (
                      <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        R{opponentMetric.round_number}: ${opponentMetric.capital.toLocaleString()}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 text-center absolute" style={{ bottom: '-20px', left: '50%', transform: 'translateX(-50%)' }}>
                    R{metric.round_number}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Profit Comparison</span>
          </div>
          <div className="flex items-center gap-2 h-32 border-b border-gray-200">
            {myMetrics.map((metric, index) => {
              const myIsPositive = metric.profit >= 0;
              const myHeight = (Math.abs(metric.profit) / maxProfit) * 50;

              const opponentMetric = opponentMetrics[index];
              const opponentIsPositive = opponentMetric ? opponentMetric.profit >= 0 : false;
              const opponentHeight = opponentMetric ? (Math.abs(opponentMetric.profit) / maxProfit) * 50 : 0;

              return (
                <div key={index} className="flex-1 flex gap-1 items-center justify-center">
                  <div className="flex-1 flex flex-col items-center justify-center group relative">
                    <div
                      className={`${
                        myIsPositive ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                      } transition-all rounded`}
                      style={{
                        height: `${myHeight}%`,
                        marginTop: myIsPositive ? 'auto' : '0',
                        marginBottom: myIsPositive ? '0' : 'auto',
                      }}
                    ></div>
                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      R{metric.round_number}: ${metric.profit.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col items-center justify-center group relative">
                    {opponentMetric && (
                      <>
                        <div
                          className={`${
                            opponentIsPositive ? 'bg-blue-500 hover:bg-blue-600' : 'bg-orange-500 hover:bg-orange-600'
                          } transition-all rounded`}
                          style={{
                            height: `${opponentHeight}%`,
                            marginTop: opponentIsPositive ? 'auto' : '0',
                            marginBottom: opponentIsPositive ? '0' : 'auto',
                          }}
                        ></div>
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          R{opponentMetric.round_number}: ${opponentMetric.profit.toLocaleString()}
                        </div>
                      </>
                    )}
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
