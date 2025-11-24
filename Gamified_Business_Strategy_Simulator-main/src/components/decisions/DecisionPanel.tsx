import { useState } from 'react';
import { MarketingDecisions } from './MarketingDecisions';
import { FinanceDecisions } from './FinanceDecisions';
import { HRDecisions } from './HRDecisions';
import { OperationsDecisions } from './OperationsDecisions';
import { TrendingUp, DollarSign, Users, Package } from 'lucide-react';

interface DecisionPanelProps {
  businessId: string;
  currentRound: number;
  onSubmitDecisions: (decisions: Record<string, unknown>) => void;
  loading: boolean;
}

type DecisionCategory = 'marketing' | 'finance' | 'hr' | 'operations';

export function DecisionPanel({ businessId, currentRound, onSubmitDecisions, loading }: DecisionPanelProps) {
  const [activeCategory, setActiveCategory] = useState<DecisionCategory>('marketing');
  const [decisions, setDecisions] = useState({
    marketing: {},
    finance: {},
    hr: {},
    operations: {},
  });

  const categories = [
    { id: 'marketing' as DecisionCategory, label: 'Marketing', icon: TrendingUp, color: 'blue' },
    { id: 'finance' as DecisionCategory, label: 'Finance', icon: DollarSign, color: 'green' },
    { id: 'hr' as DecisionCategory, label: 'Human Resources', icon: Users, color: 'orange' },
    { id: 'operations' as DecisionCategory, label: 'Operations', icon: Package, color: 'red' },
  ];

  const handleCategoryDecision = (category: DecisionCategory, data: Record<string, unknown>) => {
    setDecisions((prev) => ({
      ...prev,
      [category]: data,
    }));
  };

  const handleSubmit = () => {
    onSubmitDecisions(decisions);
  };

  const isComplete = Object.values(decisions).every((d) => Object.keys(d).length > 0);

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="border-b border-gray-200">
        <div className="flex overflow-x-auto">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-1 min-w-fit px-6 py-4 font-semibold transition ${
                  isActive
                    ? `bg-${cat.color}-50 text-${cat.color}-700 border-b-2 border-${cat.color}-600`
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5 inline mr-2" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-6">
        {activeCategory === 'marketing' && (
          <MarketingDecisions
            businessId={businessId}
            onUpdate={(data) => handleCategoryDecision('marketing', data)}
          />
        )}
        {activeCategory === 'finance' && (
          <FinanceDecisions
            businessId={businessId}
            onUpdate={(data) => handleCategoryDecision('finance', data)}
          />
        )}
        {activeCategory === 'hr' && (
          <HRDecisions
            businessId={businessId}
            onUpdate={(data) => handleCategoryDecision('hr', data)}
          />
        )}
        {activeCategory === 'operations' && (
          <OperationsDecisions
            businessId={businessId}
            onUpdate={(data) => handleCategoryDecision('operations', data)}
          />
        )}
      </div>

      <div className="border-t border-gray-200 p-6 bg-gray-50">
        <button
          onClick={handleSubmit}
          disabled={!isComplete || loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Processing Round...' : `Submit Round ${currentRound} Decisions`}
        </button>
        {!isComplete && (
          <p className="text-sm text-gray-600 text-center mt-2">
            Complete decisions in all categories to proceed
          </p>
        )}
      </div>
    </div>
  );
}
