import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, X, Check, XCircle } from 'lucide-react';

interface Notification {
  id: string;
  from_username: string;
  duel_id: string;
  notification_type: string;
  status: string;
  created_at: string;
}

interface DuelNotificationsProps {
  onAcceptChallenge: (duelId: string) => void;
}

export function DuelNotifications({ onAcceptChallenge }: DuelNotificationsProps) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showPanel, setShowPanel] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotifications = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('duel_notifications')
      .select(`
        id,
        duel_id,
        notification_type,
        status,
        created_at,
        from_user_id
      `)
      .eq('to_user_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading notifications:', error);
      return;
    }

    const notificationsWithUsernames = await Promise.all(
      (data || []).map(async (notif) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', notif.from_user_id)
          .single();

        return {
          id: notif.id,
          from_username: profile?.username || 'Unknown',
          duel_id: notif.duel_id || '',
          notification_type: notif.notification_type,
          status: notif.status,
          created_at: notif.created_at,
        };
      })
    );

    setNotifications(notificationsWithUsernames);
    setUnreadCount(notificationsWithUsernames.length);
  };

  const handleAccept = async (notificationId: string, duelId: string) => {
    if (!user) return;

    const businessName = prompt('Enter your business name:');
    if (!businessName) return;

    try {
      const { data: duel, error: duelError } = await supabase
        .from('duels')
        .select('*')
        .eq('id', duelId)
        .single();

      if (duelError) throw duelError;

      await supabase
        .from('duels')
        .update({
          player2_business_name: businessName,
          status: 'active',
        })
        .eq('id', duelId);

      await supabase
        .from('duel_notifications')
        .update({ status: 'accepted' })
        .eq('id', notificationId);

      await supabase.from('duel_metrics').insert({
        duel_id: duelId,
        player_id: user.id,
        round_number: 0,
        revenue: 0,
        expenses: 0,
        profit: 0,
        capital: duel.starting_capital,
        customer_satisfaction: 50,
        employee_morale: 50,
        market_share: 10,
        brand_awareness: 20,
      });

      loadNotifications();
      onAcceptChallenge(duelId);
    } catch (error) {
      console.error('Error accepting challenge:', error);
      alert('Failed to accept challenge');
    }
  };

  const handleDecline = async (notificationId: string, fromUserId: string) => {
    try {
      await supabase
        .from('duel_notifications')
        .update({ status: 'declined' })
        .eq('id', notificationId);

      if (user) {
        await supabase.from('duel_notifications').insert({
          from_user_id: user.id,
          to_user_id: fromUserId,
          notification_type: 'challenge_declined',
          status: 'accepted',
        });
      }

      loadNotifications();
    } catch (error) {
      console.error('Error declining challenge:', error);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2 hover:bg-white rounded-lg transition"
      >
        <Bell className="w-6 h-6 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {showPanel && (
        <div className="absolute top-16 right-6 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-bold text-gray-900">Duel Notifications</h3>
            <button
              onClick={() => setShowPanel(false)}
              className="p-1 hover:bg-gray-100 rounded transition"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-600">
                No new notifications
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-4 hover:bg-gray-50">
                    {notif.notification_type === 'challenge_request' && (
                      <>
                        <p className="text-sm text-gray-900 mb-3">
                          <span className="font-semibold">{notif.from_username}</span> has challenged you to a duel!
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAccept(notif.id, notif.duel_id)}
                            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 text-sm"
                          >
                            <Check className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() => handleDecline(notif.id, notif.from_username)}
                            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2 text-sm"
                          >
                            <XCircle className="w-4 h-4" />
                            Decline
                          </button>
                        </div>
                      </>
                    )}
                    {notif.notification_type === 'challenge_declined' && (
                      <p className="text-sm text-gray-900">
                        <span className="font-semibold">{notif.from_username}</span> has declined your challenge
                      </p>
                    )}
                    {notif.notification_type === 'match_found' && (
                      <>
                        <p className="text-sm text-gray-900 mb-3">
                          Match found! You're dueling against <span className="font-semibold">{notif.from_username}</span>
                        </p>
                        <button
                          onClick={() => onAcceptChallenge(notif.duel_id)}
                          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition text-sm"
                        >
                          Start Duel
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
