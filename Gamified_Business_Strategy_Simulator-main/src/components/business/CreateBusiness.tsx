import { useState } from 'react';
import { Building2, DollarSign } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface CreateBusinessProps {
  onBusinessCreated: () => void;
}

const INDUSTRIES = [
  { value: 'retail', label: 'Retail', description: 'Physical and online stores' },
  { value: 'tech', label: 'Technology', description: 'Software and tech products' },
  { value: 'manufacturing', label: 'Manufacturing', description: 'Production and assembly' },
  { value: 'service', label: 'Service', description: 'Professional services' },
  { value: 'food', label: 'Food & Beverage', description: 'Restaurants and catering' },
  { value: 'healthcare', label: 'Healthcare', description: 'Medical and wellness' },
];

const CAPITAL_OPTIONS = [
  { value: 50000, label: '$50,000', difficulty: 'Hard' },
  { value: 100000, label: '$100,000', difficulty: 'Medium' },
  { value: 200000, label: '$200,000', difficulty: 'Easy' },
];

export function CreateBusiness({ onBusinessCreated }: CreateBusinessProps) {
  const { user } = useAuth();
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [startingCapital, setStartingCapital] = useState(100000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const { data: business, error: businessError } = await supabase
        .from('businesses')
        .insert({
          user_id: user.id,
          name: businessName,
          industry,
          starting_capital: startingCapital,
          current_capital: startingCapital,
          current_round: 0,
          status: 'active',
        })
        .select()
        .single();

      if (businessError) throw businessError;

      const { error: metricsError } = await supabase
        .from('business_metrics')
        .insert({
          business_id: business.id,
          round_number: 0,
          revenue: 0,
          expenses: 0,
          profit: 0,
          cashflow: startingCapital,
          customer_satisfaction: 50,
          employee_morale: 50,
          market_share: 10,
          brand_awareness: 20,
        });

      if (metricsError) throw metricsError;

      onBusinessCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create business');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <Building2 className="w-10 h-10 text-blue-600" />
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Create Your Business</h2>
            <p className="text-gray-600">Choose your industry and starting conditions</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="My Amazing Company"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Industry
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INDUSTRIES.map((ind) => (
                <button
                  key={ind.value}
                  type="button"
                  onClick={() => setIndustry(ind.value)}
                  className={`p-4 border-2 rounded-lg text-left transition ${
                    industry === ind.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold text-gray-900">{ind.label}</div>
                  <div className="text-sm text-gray-600">{ind.description}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <DollarSign className="w-4 h-4 inline mr-1" />
              Starting Capital
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {CAPITAL_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStartingCapital(option.value)}
                  className={`p-4 border-2 rounded-lg text-center transition ${
                    startingCapital === option.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-bold text-xl text-gray-900">{option.label}</div>
                  <div className="text-sm text-gray-600 mt-1">{option.difficulty}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !industry}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Business...' : 'Start Your Journey'}
          </button>
        </form>
      </div>
    </div>
  );
}
