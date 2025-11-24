import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { SimulationEngine } from '../../lib/simulationEngine';
import { DecisionPanel } from '../decisions/DecisionPanel';
import { DuelMetricsDisplay } from './DuelMetricsDisplay';
import { DuelPerformanceChart } from './DuelPerformanceChart';
import { EventLog } from '../dashboard/EventLog';
import { Flag, Clock, User } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Duel = Database['public']['Tables']['duels']['Row'];
type DuelMetrics = Database['public']['Tables']['duel_metrics']['Row'];

interface DuelArenaProps {
  duelId: string;
  matchType: 'friend_challenge' | 'quick_match' | 'local';
  onDuelComplete: () => void;
}

export function DuelArena({ duelId, matchType, onDuelComplete }: DuelArenaProps) {
  const { user } = useAuth();
  const [duel, setDuel] = useState<Duel | null>(null);
  const [myMetrics, setMyMetrics] = useState<DuelMetrics | null>(null);
  const [opponentMetrics, setOpponentMetrics] = useState<DuelMetrics | null>(null);
  const [allMyMetrics, setAllMyMetrics] = useState<DuelMetrics[]>([]);
  const [allOpponentMetrics, setAllOpponentMetrics] = useState<DuelMetrics[]>([]);
  const [opponentUsername, setOpponentUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingRound, setProcessingRound] = useState(false);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [opponentStatus, setOpponentStatus] = useState('Waiting');
  const [hasSubmittedDecisions, setHasSubmittedDecisions] = useState(false);
  const [showRoundResults, setShowRoundResults] = useState(false);
  const [roundResultsData, setRoundResultsData] = useState<{
    myProfit: number;
    opponentProfit: number;
    myCapital: number;
    opponentCapital: number;
    winner: string;
  } | null>(null);
  const [countdown, setCountdown] = useState(10);
  const [showGiveUpConfirm, setShowGiveUpConfirm] = useState(false);
  const [showFinalResults, setShowFinalResults] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);

  useEffect(() => {
    loadDuelData();
    const interval = setInterval(loadDuelData, 3000);
    return () => clearInterval(interval);
  }, [duelId]);

  useEffect(() => {
    if (showRoundResults && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (showRoundResults && countdown === 0) {
      handleNextRound();
    }
  }, [showRoundResults, countdown]);

  const loadDuelData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data: duelData, error: duelError } = await supabase
        .from('duels')
        .select('*')
        .eq('id', duelId)
        .single();

      if (duelError) throw duelError;
      setDuel(duelData);

      const opponentId = matchType === 'local'
        ? user.id
        : (duelData.player1_id === user.id ? duelData.player2_id : duelData.player1_id);

      if (opponentId && matchType !== 'local') {
        const { data: opponentProfile } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', opponentId)
          .single();

        setOpponentUsername(opponentProfile?.username || 'Opponent');
      } else {
        setOpponentUsername(duelData.player2_business_name || 'Player 2');
      }

      const currentRound = duelData.current_round;

      const { data: myMetricsData, error: myMetricsError } = await supabase
        .from('duel_metrics')
        .select('*')
        .eq('duel_id', duelId)
        .eq('player_id', user.id)
        .eq('round_number', currentRound)
        .maybeSingle();

      if (myMetricsError) throw myMetricsError;
      setMyMetrics(myMetricsData);

      const { data: allMyMetricsData } = await supabase
        .from('duel_metrics')
        .select('*')
        .eq('duel_id', duelId)
        .eq('player_id', user.id)
        .order('round_number', { ascending: true });

      setAllMyMetrics(allMyMetricsData || []);

      if (matchType === 'local') {
        const { data: opponentMetricsData } = await supabase
          .from('duel_metrics')
          .select('*')
          .eq('duel_id', duelId)
          .eq('round_number', currentRound)
          .neq('player_id', user.id)
          .maybeSingle();

        setOpponentMetrics(opponentMetricsData);

        const { data: allOpponentMetricsData } = await supabase
          .from('duel_metrics')
          .select('*')
          .eq('duel_id', duelId)
          .neq('player_id', user.id)
          .order('round_number', { ascending: true });

        setAllOpponentMetrics(allOpponentMetricsData || []);
      } else if (opponentId) {
        const { data: opponentMetricsData } = await supabase
          .from('duel_metrics')
          .select('*')
          .eq('duel_id', duelId)
          .eq('player_id', opponentId)
          .eq('round_number', currentRound)
          .maybeSingle();

        setOpponentMetrics(opponentMetricsData);

        const { data: allOpponentMetricsData } = await supabase
          .from('duel_metrics')
          .select('*')
          .eq('duel_id', duelId)
          .eq('player_id', opponentId)
          .order('round_number', { ascending: true });

        setAllOpponentMetrics(allOpponentMetricsData || []);
      }

      setIsMyTurn(duelData.current_turn_player_id === user.id);

      const { data: myDecisions } = await supabase
        .from('duel_decisions')
        .select('*')
        .eq('duel_id', duelId)
        .eq('player_id', user.id)
        .eq('round_number', currentRound + 1);

      setHasSubmittedDecisions((myDecisions?.length || 0) >= 4);

      if (duelData.status === 'completed') {
        setShowFinalResults(true);
      }
    } catch (error) {
      console.error('Error loading duel data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitDecisions = async (decisions: Record<string, unknown>) => {
    if (!user || !duel || !myMetrics) return;

    setProcessingRound(true);
    try {
      const newRound = duel.current_round + 1;

      await supabase.from('duel_decisions').insert([
        {
          duel_id: duelId,
          player_id: user.id,
          round_number: newRound,
          category: 'marketing',
          decision_data: decisions.marketing || {},
        },
        {
          duel_id: duelId,
          player_id: user.id,
          round_number: newRound,
          category: 'finance',
          decision_data: decisions.finance || {},
        },
        {
          duel_id: duelId,
          player_id: user.id,
          round_number: newRound,
          category: 'hr',
          decision_data: decisions.hr || {},
        },
        {
          duel_id: duelId,
          player_id: user.id,
          round_number: newRound,
          category: 'operations',
          decision_data: decisions.operations || {},
        },
      ]);

      setHasSubmittedDecisions(true);

      const { data: opponentDecisions } = await supabase
        .from('duel_decisions')
        .select('*')
        .eq('duel_id', duelId)
        .neq('player_id', user.id)
        .eq('round_number', newRound);

      if (matchType === 'local') {
        if (currentPlayer === 1) {
          setCurrentPlayer(2);
          await supabase
            .from('duels')
            .update({ current_turn_player_id: duel.player2_id })
            .eq('id', duelId);
        } else {
          await processRoundResults(newRound, decisions);
        }
      } else if ((opponentDecisions?.length || 0) >= 4) {
        await processRoundResults(newRound, decisions);
      } else {
        await supabase
          .from('duels')
          .update({
            current_turn_player_id: duel.player1_id === user.id ? duel.player2_id : duel.player1_id,
          })
          .eq('id', duelId);
      }
    } catch (error) {
      console.error('Error processing round:', error);
    } finally {
      setProcessingRound(false);
    }
  };

  const processRoundResults = async (newRound: number, myDecisions: Record<string, unknown>) => {
    if (!user || !duel || !myMetrics || !opponentMetrics) return;

    const engine = new SimulationEngine(duel.industry, duel.starting_capital);

    const myOutcomes = engine.calculateRoundOutcome(
      myDecisions as Parameters<typeof engine.calculateRoundOutcome>[0],
      {
        revenue: myMetrics.revenue,
        expenses: myMetrics.expenses,
        customer_satisfaction: myMetrics.customer_satisfaction,
        employee_morale: myMetrics.employee_morale,
        market_share: myMetrics.market_share,
        brand_awareness: myMetrics.brand_awareness,
        current_capital: myMetrics.capital,
      }
    );

    const { data: opponentDecisionsData } = await supabase
      .from('duel_decisions')
      .select('*')
      .eq('duel_id', duelId)
      .neq('player_id', user.id)
      .eq('round_number', newRound);

    const opponentDecisions = {
      marketing: opponentDecisionsData?.find((d) => d.category === 'marketing')?.decision_data || {},
      finance: opponentDecisionsData?.find((d) => d.category === 'finance')?.decision_data || {},
      hr: opponentDecisionsData?.find((d) => d.category === 'hr')?.decision_data || {},
      operations: opponentDecisionsData?.find((d) => d.category === 'operations')?.decision_data || {},
    };

    const opponentOutcomes = engine.calculateRoundOutcome(
      opponentDecisions as Parameters<typeof engine.calculateRoundOutcome>[0],
      {
        revenue: opponentMetrics.revenue,
        expenses: opponentMetrics.expenses,
        customer_satisfaction: opponentMetrics.customer_satisfaction,
        employee_morale: opponentMetrics.employee_morale,
        market_share: opponentMetrics.market_share,
        brand_awareness: opponentMetrics.brand_awareness,
        current_capital: opponentMetrics.capital,
      }
    );

    await supabase.from('duel_metrics').insert([
      {
        duel_id: duelId,
        player_id: user.id,
        round_number: newRound,
        ...myOutcomes,
      },
      {
        duel_id: duelId,
        player_id: matchType === 'local' ? user.id : (duel.player1_id === user.id ? duel.player2_id : duel.player1_id),
        round_number: newRound,
        ...opponentOutcomes,
      },
    ]);

    const myRoundWin = myOutcomes.profit > opponentOutcomes.profit ? 1 : 0;
    const opponentRoundWin = opponentOutcomes.profit > myOutcomes.profit ? 1 : 0;

    let newPlayer1RoundsWon = duel.player1_rounds_won;
    let newPlayer2RoundsWon = duel.player2_rounds_won;

    if (duel.player1_id === user.id) {
      newPlayer1RoundsWon += myRoundWin;
      newPlayer2RoundsWon += opponentRoundWin;
    } else {
      newPlayer1RoundsWon += opponentRoundWin;
      newPlayer2RoundsWon += myRoundWin;
    }

    const isLastRound = newRound >= 7;
    let winnerId = null;
    let newStatus = duel.status;

    if (isLastRound) {
      winnerId = newPlayer1RoundsWon > newPlayer2RoundsWon ? duel.player1_id : duel.player2_id;
      newStatus = 'completed';
    }

    await supabase
      .from('duels')
      .update({
        current_round: newRound,
        player1_rounds_won: newPlayer1RoundsWon,
        player2_rounds_won: newPlayer2RoundsWon,
        current_turn_player_id: duel.player1_id,
        status: newStatus,
        winner_id: winnerId,
      })
      .eq('id', duelId);

    setRoundResultsData({
      myProfit: myOutcomes.profit,
      opponentProfit: opponentOutcomes.profit,
      myCapital: myOutcomes.cashflow,
      opponentCapital: opponentOutcomes.cashflow,
      winner: myOutcomes.profit > opponentOutcomes.profit ? 'You' : opponentUsername,
    });

    setShowRoundResults(true);
    setCountdown(10);
    setHasSubmittedDecisions(false);
    setCurrentPlayer(1);
  };

  const handleNextRound = async () => {
    setShowRoundResults(false);
    setRoundResultsData(null);
    await loadDuelData();
  };

  const handleGiveUp = async () => {
    if (!user || !duel) return;

    setShowGiveUpConfirm(false);

    try {
      const winnerId = duel.player1_id === user.id ? duel.player2_id : duel.player1_id;

      await supabase
        .from('duels')
        .update({
          status: 'completed',
          winner_id: winnerId,
        })
        .eq('id', duelId);

      alert('You have given up. Better luck next time!');
      onDuelComplete();
    } catch (error) {
      console.error('Error giving up:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading duel...</p>
        </div>
      </div>
    );
  }

  if (!duel || !myMetrics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Failed to load duel data</p>
          <button onClick={onDuelComplete} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">
            Back to Businesses
          </button>
        </div>
      </div>
    );
  }

  if (showFinalResults) {
    const myRoundsWon = duel.player1_id === user.id ? duel.player1_rounds_won : duel.player2_rounds_won;
    const opponentRoundsWon = duel.player1_id === user.id ? duel.player2_rounds_won : duel.player1_rounds_won;
    const iWon = duel.winner_id === user.id;

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className={`text-center mb-6 ${iWon ? 'text-green-600' : 'text-red-600'}`}>
            <h2 className="text-4xl font-bold mb-2">{iWon ? 'VICTORY!' : 'DEFEAT'}</h2>
            <p className="text-gray-600">Duel Complete</p>
          </div>

          <div className="overflow-x-auto mb-6">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Rank</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Player</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Rounds Won</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Capital</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className={iWon ? 'bg-green-50' : ''}>
                  <td className="px-4 py-3">{iWon ? '1' : '2'}</td>
                  <td className="px-4 py-3 font-semibold">You</td>
                  <td className="px-4 py-3">{myRoundsWon}</td>
                  <td className="px-4 py-3">${myMetrics.capital.toLocaleString()}</td>
                </tr>
                <tr className={!iWon ? 'bg-green-50' : ''}>
                  <td className="px-4 py-3">{!iWon ? '1' : '2'}</td>
                  <td className="px-4 py-3 font-semibold">{opponentUsername}</td>
                  <td className="px-4 py-3">{opponentRoundsWon}</td>
                  <td className="px-4 py-3">${opponentMetrics?.capital.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <button
            onClick={onDuelComplete}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
          >
            Back to Businesses
          </button>
        </div>
      </div>
    );
  }

  if (showRoundResults && roundResultsData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Round {duel.current_round} Results
            </h2>
            <p className={`text-xl font-semibold ${
              roundResultsData.winner === 'You' ? 'text-green-600' : 'text-red-600'
            }`}>
              {roundResultsData.winner} Won This Round!
            </p>
          </div>

          <div className="overflow-x-auto mb-6">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Rank</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Player</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Profit</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Capital</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className={roundResultsData.winner === 'You' ? 'bg-green-50' : ''}>
                  <td className="px-4 py-3">{roundResultsData.winner === 'You' ? '1' : '2'}</td>
                  <td className="px-4 py-3 font-semibold">You</td>
                  <td className="px-4 py-3">${roundResultsData.myProfit.toLocaleString()}</td>
                  <td className="px-4 py-3">${roundResultsData.myCapital.toLocaleString()}</td>
                </tr>
                <tr className={roundResultsData.winner !== 'You' ? 'bg-green-50' : ''}>
                  <td className="px-4 py-3">{roundResultsData.winner !== 'You' ? '1' : '2'}</td>
                  <td className="px-4 py-3 font-semibold">{opponentUsername}</td>
                  <td className="px-4 py-3">${roundResultsData.opponentProfit.toLocaleString()}</td>
                  <td className="px-4 py-3">${roundResultsData.opponentCapital.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <button
            onClick={handleNextRound}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
          >
            Next Round ({countdown}s)
          </button>
        </div>
      </div>
    );
  }

  if (matchType === 'local' && !isMyTurn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-12 max-w-md text-center">
          <Clock className="w-20 h-20 text-blue-600 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {currentPlayer === 2 ? 'Player 2' : 'Player 1'}'s Turn
          </h2>
          <p className="text-gray-600 mb-8">Please hand the device to the other player</p>
          <button
            onClick={() => setIsMyTurn(true)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            I'm Ready
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Flag className="w-8 h-8 text-red-600" />
                Duel Arena
              </h1>
              <p className="text-gray-600">
                Round {duel.current_round} of 7 | {duel.player1_business_name} vs {duel.player2_business_name}
              </p>
            </div>
            <button
              onClick={() => setShowGiveUpConfirm(true)}
              className="px-4 py-2 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition font-semibold"
            >
              Give Up
            </button>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-600" />
                <span className="font-semibold text-gray-900">Opponent: {opponentUsername}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isMyTurn ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                }`}>
                  {isMyTurn ? 'Your Turn' : 'Waiting'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  hasSubmittedDecisions ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {hasSubmittedDecisions ? 'Submitted' : 'Not Submitted'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <DuelMetricsDisplay myMetrics={myMetrics} opponentMetrics={opponentMetrics} opponentName={opponentUsername} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DuelPerformanceChart myMetrics={allMyMetrics} opponentMetrics={allOpponentMetrics} />
          <EventLog businessId={duelId} currentRound={duel.current_round} />
        </div>

        {isMyTurn && !hasSubmittedDecisions && (
          <DecisionPanel
            businessId={duelId}
            currentRound={duel.current_round + 1}
            onSubmitDecisions={handleSubmitDecisions}
            loading={processingRound}
          />
        )}

        {hasSubmittedDecisions && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <Clock className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Waiting for Opponent</h3>
            <p className="text-gray-600">Your decisions have been submitted. Please wait for your opponent to finish.</p>
          </div>
        )}
      </div>

      {showGiveUpConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Confirm Give Up</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to give up? You will lose this duel immediately.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleGiveUp}
                className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-semibold"
              >
                Yes, Give Up
              </button>
              <button
                onClick={() => setShowGiveUpConfirm(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
