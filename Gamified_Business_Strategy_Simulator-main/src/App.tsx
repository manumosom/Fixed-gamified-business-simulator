import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthPage } from './components/auth/AuthPage';
import { BusinessSelection } from './components/business/BusinessSelection';
import { CreateBusiness } from './components/business/CreateBusiness';
import { Dashboard } from './components/dashboard/Dashboard';
import { Leaderboard } from './components/leaderboard/Leaderboard';
import { AdminPanel } from './components/admin/AdminPanel';
import { WelcomeTutorial } from './components/tutorial/WelcomeTutorial';
import { DuelMatchmaking } from './components/duels/DuelMatchmaking';
import { DuelArena } from './components/duels/DuelArena';
import { DuelNotifications } from './components/duels/DuelNotifications';

type AppView = 'businesses' | 'create' | 'dashboard' | 'leaderboard' | 'admin' | 'duels' | 'duel_arena';

function AppContent() {
  const { user, loading, isAdmin } = useAuth();
  const [view, setView] = useState<AppView>('businesses');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [selectedDuelId, setSelectedDuelId] = useState<string | null>(null);
  const [duelMatchType, setDuelMatchType] = useState<'friend_challenge' | 'quick_match' | 'local'>('quick_match');

  useEffect(() => {
    if (user) {
      const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
      if (!hasSeenTutorial) {
        setShowTutorial(true);
      }
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  if (view === 'admin' && isAdmin) {
    return <AdminPanel onBack={() => setView('businesses')} />;
  }

  if (view === 'leaderboard') {
    return <Leaderboard onBack={() => setView('businesses')} />;
  }

  if (view === 'duels') {
    return (
      <DuelMatchmaking
        onBack={() => setView('businesses')}
        onMatchStarted={(duelId, matchType) => {
          setSelectedDuelId(duelId);
          setDuelMatchType(matchType);
          setView('duel_arena');
        }}
      />
    );
  }

  if (view === 'duel_arena' && selectedDuelId) {
    return (
      <DuelArena
        duelId={selectedDuelId}
        matchType={duelMatchType}
        onDuelComplete={() => {
          setView('businesses');
          setSelectedDuelId(null);
        }}
      />
    );
  }

  if (view === 'create') {
    return (
      <CreateBusiness
        onBusinessCreated={() => setView('businesses')}
      />
    );
  }

  if (view === 'dashboard' && selectedBusinessId) {
    return (
      <Dashboard
        businessId={selectedBusinessId}
        onBackToSelection={() => {
          setView('businesses');
          setSelectedBusinessId(null);
        }}
      />
    );
  }

  return (
    <>
      {showTutorial && (
        <WelcomeTutorial
          onComplete={() => {
            setShowTutorial(false);
            localStorage.setItem('hasSeenTutorial', 'true');
          }}
        />
      )}
      <div className="relative">
        <div className="absolute top-6 right-6 z-40">
          <DuelNotifications
            onAcceptChallenge={(duelId) => {
              setSelectedDuelId(duelId);
              setDuelMatchType('friend_challenge');
              setView('duel_arena');
            }}
          />
        </div>
        <BusinessSelection
          onSelectBusiness={(id) => {
            setSelectedBusinessId(id);
            setView('dashboard');
          }}
          onCreateNew={() => setView('create')}
          onViewLeaderboard={() => setView('leaderboard')}
          onViewDuels={() => setView('duels')}
        />
      </div>
      {isAdmin && (
        <button
          onClick={() => setView('admin')}
          className="fixed bottom-6 right-6 px-6 py-3 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition font-semibold"
        >
          Admin Panel
        </button>
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
