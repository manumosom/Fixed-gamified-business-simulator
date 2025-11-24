import { TrendingUp, TrendingDown, DollarSign, Users, Target, Award } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type BusinessMetrics = Database['public']['Tables']['business_metrics']['Row'];

interface MetricsDisplayProps {
  metrics: BusinessMetrics;
  capital: number;
}

export function MetricsDisplay({ metrics, capital }: MetricsDisplayProps) {
  const metricCards = [
    {
      label: 'Capital',
      value: `$${capital.toLocaleString()}`,
      icon: DollarSign,
      color: capital > 0 ? 'green' : 'red',
    },
    {
      label: 'Revenue',
      value: `$${metrics.revenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'blue',
    },
    {
      label: 'Expenses',
      value: `$${metrics.expenses.toLocaleString()}`,
      icon: TrendingDown,
      color: 'orange',
    },
    {
      label: 'Profit',
      value: `$${metrics.profit.toLocaleString()}`,
      icon: metrics.profit >= 0 ? TrendingUp : TrendingDown,
      color: metrics.profit >= 0 ? 'green' : 'red',
    },
  ];

  const performanceMetrics = [
    {
      label: 'Customer Satisfaction',
      value: metrics.customer_satisfaction,
      icon: Users,
      color: 'blue',
    },
    {
      label: 'Employee Morale',
      value: metrics.employee_morale,
      icon: Award,
      color: 'green',
    },
    {
      label: 'Market Share',
      value: `${metrics.market_share}%`,
      icon: Target,
      color: 'orange',
    },
    {
      label: 'Brand Awareness',
      value: metrics.brand_awareness,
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
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Indicators</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {performanceMetrics.map((metric) => {
            const Icon = metric.icon;
            const numValue = typeof metric.value === 'string'
              ? parseFloat(metric.value)
              : metric.value;

            return (
              <div key={metric.label}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-600">{metric.label}</span>
                </div>
                <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`absolute top-0 left-0 h-full rounded-full transition-all ${
                      getColorClass(metric.color).replace('text-', 'bg-').split(' ')[0]
                    }`}
                    style={{ width: `${Math.min(numValue, 100)}%` }}
                  ></div>
                </div>
                <div className="text-sm font-semibold text-gray-900 mt-1">{metric.value}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
