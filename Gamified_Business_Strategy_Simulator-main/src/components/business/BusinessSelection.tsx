import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Building2, Plus, Play, Trophy, Swords } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Business = Database['public']['Tables']['businesses']['Row'];

interface BusinessSelectionProps {
  onSelectBusiness: (businessId: string) => void;
  onCreateNew: () => void;
  onViewLeaderboard: () => void;
  onViewDuels: () => void;
}

export function BusinessSelection({ onSelectBusiness, onCreateNew, onViewLeaderboard, onViewDuels }: BusinessSelectionProps) {
  const { user, signOut, profile } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBusinesses();
  }, [user]);

  const loadBusinesses = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBusinesses(data || []);
    } catch (error) {
      console.error('Error loading businesses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      active: { label: 'Active', color: 'bg-green-100 text-green-700' },
      paused: { label: 'Paused', color: 'bg-yellow-100 text-yellow-700' },
      completed: { label: 'Completed', color: 'bg-blue-100 text-blue-700' },
      bankrupt: { label: 'Bankrupt', color: 'bg-red-100 text-red-700' },
    };
    const config = statusMap[status] || statusMap.active;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Your Businesses</h1>
            <p className="text-gray-600 mt-2">Welcome back, {profile?.username}!</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onViewDuels}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              <Swords className="w-5 h-5" />
              Duel
            </button>
            <button
              onClick={onViewLeaderboard}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
            >
              <Trophy className="w-5 h-5" />
              Leaderboard
            </button>
            <button
              onClick={signOut}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your businesses...</p>
          </div>
        ) : (
          <>
            {businesses.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
                <Building2 className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">No Businesses Yet</h2>
                <p className="text-gray-600 mb-8">
                  Ready to start your entrepreneurial journey? Create your first business now!
                </p>
                <button
                  onClick={onCreateNew}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition inline-flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Create Your First Business
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  {businesses.map((business) => (
                    <div
                      key={business.id}
                      className="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden"
                    >
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                              {business.name}
                            </h3>
                            <p className="text-sm text-gray-600 capitalize">{business.industry}</p>
                          </div>
                          {getStatusBadge(business.status)}
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Round</span>
                            <span className="font-semibold text-gray-900">{business.current_round}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Capital</span>
                            <span className={`font-semibold ${
                              business.current_capital > 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              ${business.current_capital.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {business.status === 'active' && (
                          <button
                            onClick={() => onSelectBusiness(business.id)}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                          >
                            <Play className="w-4 h-4" />
                            Continue Playing
                          </button>
                        )}
                        {business.status === 'bankrupt' && (
                          <button
                            disabled
                            className="w-full bg-gray-300 text-gray-600 py-2 px-4 rounded-lg cursor-not-allowed"
                          >
                            Business Closed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={onCreateNew}
                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-6 border-2 border-dashed border-gray-300 hover:border-blue-500 flex flex-col items-center justify-center gap-4 min-h-[200px]"
                  >
                    <Plus className="w-12 h-12 text-blue-600" />
                    <span className="text-lg font-semibold text-gray-900">Create New Business</span>
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
