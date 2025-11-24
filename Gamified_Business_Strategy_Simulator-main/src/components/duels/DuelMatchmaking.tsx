import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeft, Search, Swords, Users, Monitor } from 'lucide-react';

interface DuelMatchmakingProps {
  onBack: () => void;
  onMatchStarted: (duelId: string, matchType: 'friend_challenge' | 'quick_match' | 'local') => void;
}

type MatchmakingMode = 'menu' | 'challenge_friend' | 'quick_match_setup' | 'local_setup';

export function DuelMatchmaking({ onBack, onMatchStarted }: DuelMatchmakingProps) {
  const { user } = useAuth();
  const [mode, setMode] = useState<MatchmakingMode>('menu');
  const [friendUsername, setFriendUsername] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('retail');
  const [startingCapital, setStartingCapital] = useState(100000);
  const [player2BusinessName, setPlayer2BusinessName] = useState('');
  const [player2Industry, setPlayer2Industry] = useState('retail');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);

  const INDUSTRIES = [
    { value: 'retail', label: 'Retail' },
    { value: 'tech', label: 'Technology' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'service', label: 'Service' },
    { value: 'food', label: 'Food & Beverage' },
    { value: 'healthcare', label: 'Healthcare' },
  ];

  const CAPITAL_OPTIONS = [
    { value: 50000, label: '$50,000' },
    { value: 100000, label: '$100,000' },
    { value: 200000, label: '$200,000' },
  ];

  const handleChallengeFriend = async () => {
    if (!user || !friendUsername || !businessName) return;

    setLoading(true);
    setError('');

    try {
      const { data: friendProfile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', friendUsername)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!friendProfile) {
        setError('User not found');
        setLoading(false);
        return;
      }

      const { data: duel, error: duelError } = await supabase
        .from('duels')
        .insert({
          player1_id: user.id,
          player2_id: friendProfile.id,
          player1_business_name: businessName,
          industry,
          starting_capital: startingCapital,
          match_type: 'friend_challenge',
          status: 'pending',
          current_turn_player_id: user.id,
        })
        .select()
        .single();

      if (duelError) throw duelError;

      const { error: notifError } = await supabase
        .from('duel_notifications')
        .insert({
          from_user_id: user.id,
          to_user_id: friendProfile.id,
          duel_id: duel.id,
          notification_type: 'challenge_request',
          status: 'pending',
        });

      if (notifError) throw notifError;

      await initializeMetrics(duel.id, user.id, startingCapital);

      alert('Challenge sent! Waiting for opponent to accept...');
      onBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send challenge');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickMatch = async () => {
    if (!user || !businessName) return;

    setLoading(true);
    setSearching(true);
    setError('');

    try {
      const { data: existingQueue, error: checkError } = await supabase
        .from('matchmaking_queue')
        .select('*')
        .eq('starting_capital', startingCapital)
        .neq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1);

      if (checkError) throw checkError;

      if (existingQueue && existingQueue.length > 0) {
        const opponent = existingQueue[0];

        const { data: duel, error: duelError } = await supabase
          .from('duels')
          .insert({
            player1_id: user.id,
            player2_id: opponent.user_id,
            player1_business_name: businessName,
            player2_business_name: opponent.business_name,
            industry,
            starting_capital: startingCapital,
            match_type: 'quick_match',
            status: 'active',
            current_turn_player_id: user.id,
          })
          .select()
          .single();

        if (duelError) throw duelError;

        await supabase.from('matchmaking_queue').delete().eq('id', opponent.id);

        await initializeMetrics(duel.id, user.id, startingCapital);
        await initializeMetrics(duel.id, opponent.user_id, startingCapital);

        await supabase.from('duel_notifications').insert({
          from_user_id: user.id,
          to_user_id: opponent.user_id,
          duel_id: duel.id,
          notification_type: 'match_found',
          status: 'accepted',
        });

        onMatchStarted(duel.id, 'quick_match');
      } else {
        const { error: queueError } = await supabase
          .from('matchmaking_queue')
          .insert({
            user_id: user.id,
            business_name: businessName,
            industry,
            starting_capital: startingCapital,
          });

        if (queueError) throw queueError;

        alert('Searching for opponent... You will be notified when a match is found.');
        onBack();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to find match');
    } finally {
      setLoading(false);
      setSearching(false);
    }
  };

  const handleLocalMatch = async () => {
    if (!user || !businessName || !player2BusinessName) return;

    setLoading(true);
    setError('');

    try {
      const { data: duel, error: duelError } = await supabase
        .from('duels')
        .insert({
          player1_id: user.id,
          player2_id: user.id,
          player1_business_name: businessName,
          player2_business_name: player2BusinessName,
          industry,
          starting_capital: startingCapital,
          match_type: 'local',
          status: 'active',
          current_turn_player_id: user.id,
        })
        .select()
        .single();

      if (duelError) throw duelError;

      await initializeMetrics(duel.id, user.id, startingCapital);

      onMatchStarted(duel.id, 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create local match');
    } finally {
      setLoading(false);
    }
  };

  const initializeMetrics = async (duelId: string, playerId: string, capital: number) => {
    await supabase.from('duel_metrics').insert({
      duel_id: duelId,
      player_id: playerId,
      round_number: 0,
      revenue: 0,
      expenses: 0,
      profit: 0,
      capital,
      customer_satisfaction: 50,
      employee_morale: 50,
      market_share: 10,
      brand_awareness: 20,
    });
  };

  if (mode === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={onBack} className="p-2 hover:bg-white rounded-lg transition">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Head-to-Head Duels</h1>
              <p className="text-gray-600 mt-2">Challenge friends or compete online</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              onClick={() => setMode('quick_match_setup')}
              className="bg-white rounded-xl shadow-xl p-8 hover:shadow-2xl transition group"
            >
              <div className="flex flex-col items-center text-center">
                <div className="p-4 bg-blue-100 rounded-full mb-4 group-hover:bg-blue-200 transition">
                  <Swords className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Quick Match</h3>
                <p className="text-gray-600 text-sm">Compete with random players online</p>
              </div>
            </button>

            <button
              onClick={() => setMode('challenge_friend')}
              className="bg-white rounded-xl shadow-xl p-8 hover:shadow-2xl transition group"
            >
              <div className="flex flex-col items-center text-center">
                <div className="p-4 bg-green-100 rounded-full mb-4 group-hover:bg-green-200 transition">
                  <Users className="w-12 h-12 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Challenge a Friend</h3>
                <p className="text-gray-600 text-sm">Send a challenge to a specific user</p>
              </div>
            </button>

            <button
              onClick={() => setMode('local_setup')}
              className="bg-white rounded-xl shadow-xl p-8 hover:shadow-2xl transition group"
            >
              <div className="flex flex-col items-center text-center">
                <div className="p-4 bg-orange-100 rounded-full mb-4 group-hover:bg-orange-200 transition">
                  <Monitor className="w-12 h-12 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Play Locally</h3>
                <p className="text-gray-600 text-sm">Turn-based on the same device</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'challenge_friend') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
        <div className="max-w-2xl mx-auto p-6">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => setMode('menu')} className="p-2 hover:bg-white rounded-lg transition">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Challenge a Friend</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Friend's Username
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={friendUsername}
                    onChange={(e) => setFriendUsername(e.target.value)}
                    placeholder="Enter username"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Business Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Enter business name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Industry (applies to both players)
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind.value} value={ind.value}>
                      {ind.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Starting Capital (applies to both players)
                </label>
                <div className="grid grid-cols-3 gap-3">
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
                      <div className="font-bold text-gray-900">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleChallengeFriend}
                disabled={loading || !friendUsername || !businessName}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" />
                {loading ? 'Sending Challenge...' : 'Find and Challenge'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'quick_match_setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-2xl mx-auto p-6">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => setMode('menu')} className="p-2 hover:bg-white rounded-lg transition">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Quick Match</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Business Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Enter business name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Industry
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind.value} value={ind.value}>
                      {ind.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Starting Capital (must match for matchmaking)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {CAPITAL_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setStartingCapital(option.value)}
                      className={`p-4 border-2 rounded-lg text-center transition ${
                        startingCapital === option.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-bold text-gray-900">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleQuickMatch}
                disabled={loading || !businessName}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {searching ? 'Searching for Opponent...' : 'Start Quick Match'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'local_setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <div className="max-w-2xl mx-auto p-6">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => setMode('menu')} className="p-2 hover:bg-white rounded-lg transition">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Play Locally</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div className="border-b pb-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Player 1</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Enter business name"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Industry
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind.value} value={ind.value}>
                          {ind.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Player 2</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={player2BusinessName}
                      onChange={(e) => setPlayer2BusinessName(e.target.value)}
                      placeholder="Enter business name"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Industry
                    </label>
                    <select
                      value={player2Industry}
                      onChange={(e) => setPlayer2Industry(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind.value} value={ind.value}>
                          {ind.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Starting Capital (same for both players)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {CAPITAL_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setStartingCapital(option.value)}
                      className={`p-4 border-2 rounded-lg text-center transition ${
                        startingCapital === option.value
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-bold text-gray-900">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleLocalMatch}
                disabled={loading || !businessName || !player2BusinessName}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Starting Match...' : 'Start Local Match'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
