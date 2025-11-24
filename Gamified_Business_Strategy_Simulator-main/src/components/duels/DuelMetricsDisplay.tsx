import { TrendingUp, TrendingDown, DollarSign, Users, Target, Award } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type DuelMetrics = Database['public']['Tables']['duel_metrics']['Row'];

interface DuelMetricsDisplayProps {
  myMetrics: DuelMetrics;
  opponentMetrics: DuelMetrics | null;
  opponentName: string;
}

export function DuelMetricsDisplay({ myMetrics, opponentMetrics, opponentName }: DuelMetricsDisplayProps) {
  const metricCards = [
    {
      label: 'Your Capital',
      value: `$${myMetrics.capital.toLocaleString()}`,
      icon: DollarSign,
      color: myMetrics.capital > 0 ? 'green' : 'red',
    },
    {
      label: `${opponentName}'s Capital`,
      value: opponentMetrics ? `$${opponentMetrics.capital.toLocaleString()}` : '$0',
      icon: DollarSign,
      color: opponentMetrics && opponentMetrics.capital > 0 ? 'blue' : 'red',
    },
    {
      label: 'Your Profit',
      value: `$${myMetrics.profit.toLocaleString()}`,
      icon: myMetrics.profit >= 0 ? TrendingUp : TrendingDown,
      color: myMetrics.profit >= 0 ? 'green' : 'red',
    },
    {
      label: `${opponentName}'s Profit`,
      value: opponentMetrics ? `$${opponentMetrics.profit.toLocaleString()}` : '$0',
      icon: opponentMetrics && opponentMetrics.profit >= 0 ? TrendingUp : TrendingDown,
      color: opponentMetrics && opponentMetrics.profit >= 0 ? 'blue' : 'red',
    },
  ];

  const performanceMetrics = [
    {
      label: 'Customer Satisfaction',
      myValue: myMetrics.customer_satisfaction,
      opponentValue: opponentMetrics?.customer_satisfaction || 0,
      icon: Users,
      color: 'blue',
    },
    {
      label: 'Employee Morale',
      myValue: myMetrics.employee_morale,
      opponentValue: opponentMetrics?.employee_morale || 0,
      icon: Award,
      color: 'green',
    },
    {
      label: 'Market Share',
      myValue: myMetrics.market_share,
      opponentValue: opponentMetrics?.market_share || 0,
      icon: Target,
      color: 'orange',
    },
    {
      label: 'Brand Awareness',
      myValue: myMetrics.brand_awareness,
      opponentValue: opponentMetrics?.brand_awareness || 0,
      icon: TrendingUp,
      color: 'purple',
    },
  ];

  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      green: 'bg-green-100 text-green-700',
      red: 'bg-red-100 text-red-700',
      blue: 'bg-blue-100 text-blue-700',
      orange: 'bg-orange-100 text-orange-700',
      purple: 'bg-purple-100 text-purple-700',
    };
    return colorMap[color] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">{metric.label}</span>
                <div className={`p-2 rounded-lg ${getColorClass(metric.color)}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Comparison</h3>
        <div className="space-y-6">
          {performanceMetrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div key={metric.label}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-600">{metric.label}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">You: {metric.myValue}</div>
                    <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full rounded-full transition-all bg-green-500`}
                        style={{ width: `${Math.min(metric.myValue, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{opponentName}: {metric.opponentValue}</div>
                    <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full rounded-full transition-all bg-blue-500`}
                        style={{ width: `${Math.min(metric.opponentValue, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
