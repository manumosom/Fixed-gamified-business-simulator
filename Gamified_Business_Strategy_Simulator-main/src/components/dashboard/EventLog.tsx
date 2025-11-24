import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AlertCircle, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

interface EventLogProps {
  businessId: string;
  currentRound: number;
}

interface EventWithDetails {
  id: string;
  round_number: number;
  title: string;
  description: string;
  event_type: string;
  impact_applied: Record<string, unknown>;
}

export function EventLog({ businessId }: EventLogProps) {
  const [events, setEvents] = useState<EventWithDetails[]>([]);

  useEffect(() => {
    loadEvents();
  }, [businessId]);

  const loadEvents = async () => {
    const { data, error } = await supabase
      .from('business_events')
      .select(`
        id,
        round_number,
        impact_applied,
        events (
          title,
          description,
          event_type
        )
      `)
      .eq('business_id', businessId)
      .order('round_number', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Error loading events:', error);
      return;
    }

    const formattedEvents = (data || []).map((item: { id: string; round_number: number; impact_applied: Record<string, unknown>; events: { title: string; description: string; event_type: string } | null }) => ({
      id: item.id,
      round_number: item.round_number,
      title: item.events?.title || 'Unknown Event',
      description: item.events?.description || 'No description',
      event_type: item.events?.event_type || 'external',
      impact_applied: item.impact_applied,
    }));

    setEvents(formattedEvents);
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'economic':
        return TrendingDown;
      case 'market':
        return TrendingUp;
      case 'internal':
        return AlertCircle;
      default:
        return AlertTriangle;
    }
  };

  const getEventColor = (type: string) => {
    const colorMap: Record<string, string> = {
      economic: 'text-red-600 bg-red-50',
      market: 'text-green-600 bg-green-50',
      internal: 'text-orange-600 bg-orange-50',
      external: 'text-blue-600 bg-blue-50',
    };
    return colorMap[type] || 'text-gray-600 bg-gray-50';
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Events</h3>

      {events.length === 0 ? (
        <p className="text-gray-600 text-sm">No events yet. Events will appear as you progress.</p>
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const Icon = getEventIcon(event.event_type);
            return (
              <div
                key={event.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${getEventColor(event.event_type)}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-semibold text-gray-900">{event.title}</h4>
                      <span className="text-xs text-gray-500">Round {event.round_number}</span>
                    </div>
                    <p className="text-sm text-gray-600">{event.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
