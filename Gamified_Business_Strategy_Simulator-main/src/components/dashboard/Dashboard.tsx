import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SimulationEngine } from '../../lib/simulationEngine';
import { DecisionPanel } from '../decisions/DecisionPanel';
import { MetricsDisplay } from './MetricsDisplay';
import { PerformanceChart } from './PerformanceChart';
import { EventLog } from './EventLog';
import type { Database } from '../../lib/database.types';

type Business = Database['public']['Tables']['businesses']['Row'];
type BusinessMetrics = Database['public']['Tables']['business_metrics']['Row'];

interface DashboardProps {
  businessId: string;
  onBackToSelection: () => void;
}

export function Dashboard({ businessId, onBackToSelection }: DashboardProps) {
  const [business, setBusiness] = useState<Business | null>(null);
  const [currentMetrics, setCurrentMetrics] = useState<BusinessMetrics | null>(null);
  const [historicalMetrics, setHistoricalMetrics] = useState<BusinessMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingRound, setProcessingRound] = useState(false);

  useEffect(() => {
    loadBusinessData();
  }, [businessId]);

  const loadBusinessData = async () => {
    setLoading(true);
    try {
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .single();

      if (businessError) throw businessError;
      setBusiness(businessData);

      const { data: metricsData, error: metricsError } = await supabase
        .from('business_metrics')
        .select('*')
        .eq('business_id', businessId)
        .order('round_number', { ascending: true });

      if (metricsError) throw metricsError;
      setHistoricalMetrics(metricsData);
      setCurrentMetrics(metricsData[metricsData.length - 1]);
    } catch (error) {
      console.error('Error loading business data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitDecisions = async (decisions: Record<string, unknown>) => {
    if (!business || !currentMetrics) return;

    setProcessingRound(true);
    try {
      const engine = new SimulationEngine(business.industry, business.starting_capital);
      const outcomes = engine.calculateRoundOutcome(
        decisions as Parameters<typeof engine.calculateRoundOutcome>[0],
        {
          revenue: currentMetrics.revenue,
          expenses: currentMetrics.expenses,
          customer_satisfaction: currentMetrics.customer_satisfaction,
          employee_morale: currentMetrics.employee_morale,
          market_share: currentMetrics.market_share,
          brand_awareness: currentMetrics.brand_awareness,
          current_capital: business.current_capital,
        }
      );

      const newRound = business.current_round + 1;

      await supabase.from('decisions').insert([
        {
          business_id: businessId,
          round_number: newRound,
          category: 'marketing',
          decision_data: decisions.marketing || {},
        },
        {
          business_id: businessId,
          round_number: newRound,
          category: 'finance',
          decision_data: decisions.finance || {},
        },
        {
          business_id: businessId,
          round_number: newRound,
          category: 'hr',
          decision_data: decisions.hr || {},
        },
        {
          business_id: businessId,
          round_number: newRound,
          category: 'operations',
          decision_data: decisions.operations || {},
        },
      ]);

      await supabase
        .from('business_metrics')
        .insert({
          business_id: businessId,
          round_number: newRound,
          ...outcomes,
        });

      const newStatus = outcomes.cashflow <= 0 ? 'bankrupt' : 'active';

      await supabase
        .from('businesses')
        .update({
          current_round: newRound,
          current_capital: outcomes.cashflow,
          status: newStatus,
        })
        .eq('id', businessId);

      await loadBusinessData();
    } catch (error) {
      console.error('Error processing round:', error);
    } finally {
      setProcessingRound(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading business data...</p>
        </div>
      </div>
    );
  }

  if (!business || !currentMetrics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Failed to load business data</p>
          <button
            onClick={onBackToSelection}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Back to Selection
          </button>
        </div>
      </div>
    );
  }

  if (business.status === 'bankrupt') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <h2 className="text-3xl font-bold text-red-600 mb-4">Business Bankrupt</h2>
          <p className="text-gray-600 mb-6">
            Your business has run out of capital. Better luck next time!
          </p>
          <button
            onClick={onBackToSelection}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Start New Business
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
              <h1 className="text-3xl font-bold text-gray-900">{business.name}</h1>
              <p className="text-gray-600 capitalize">
                {business.industry} | Round {business.current_round}
              </p>
            </div>
            <button
              onClick={onBackToSelection}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Back to Businesses
            </button>
          </div>
        </div>

        <MetricsDisplay metrics={currentMetrics} capital={business.current_capital} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PerformanceChart metrics={historicalMetrics} />
          <EventLog businessId={businessId} currentRound={business.current_round} />
        </div>

        <DecisionPanel
          businessId={businessId}
          currentRound={business.current_round + 1}
          onSubmitDecisions={handleSubmitDecisions}
          loading={processingRound}
        />
      </div>
    </div>
  );
}
