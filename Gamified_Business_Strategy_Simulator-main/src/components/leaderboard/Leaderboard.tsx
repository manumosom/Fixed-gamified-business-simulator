import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Trophy, Medal, Award, ArrowLeft } from 'lucide-react';

interface LeaderboardEntry {
  business_name: string;
  username: string;
  current_capital: number;
  current_round: number;
  industry: string;
}

interface LeaderboardProps {
  onBack: () => void;
}

export function Leaderboard({ onBack }: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('businesses')
        .select(`
          name,
          current_capital,
          current_round,
          industry,
          profiles!businesses_user_id_fkey (username)
        `)
        .eq('status', 'active')
        .order('current_capital', { ascending: false })
        .limit(50);

      if (error) throw error;

      const formatted = (data || []).map((item: { name: string; current_capital: number; current_round: number; industry: string; profiles: { username: string } | null }) => ({
        business_name: item.name,
        username: item.profiles?.username || 'Unknown',
        current_capital: item.current_capital,
        current_round: item.current_round,
        industry: item.industry,
      }));

      setLeaderboard(formatted);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-orange-600" />;
    return <span className="font-bold text-gray-600">{rank}</span>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-orange-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white rounded-lg transition"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Global Leaderboard</h1>
            <p className="text-gray-600 mt-2">Top performing businesses worldwide</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading leaderboard...</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rank</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Business</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Owner</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Industry</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Round</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Capital</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {leaderboard.map((entry, index) => {
                    const rank = index + 1;
                    return (
                      <tr
                        key={index}
                        className={`hover:bg-gray-50 transition ${
                          rank <= 3 ? 'bg-yellow-50' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center w-8">
                            {getRankIcon(rank)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900">{entry.business_name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-600">{entry.username}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-600 capitalize">{entry.industry}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-900 font-medium">{entry.current_round}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-green-600 font-semibold">
                            ${entry.current_capital.toLocaleString()}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {leaderboard.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                No active businesses yet. Be the first to appear on the leaderboard!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
