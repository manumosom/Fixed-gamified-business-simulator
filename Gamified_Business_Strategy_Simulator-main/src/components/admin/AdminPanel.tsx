import { useState } from 'react';
import { ScenarioManager } from './ScenarioManager';
import { EventManager } from './EventManager';
import { UserManager } from './UserManager';
import { Shield, Calendar, Users, ArrowLeft } from 'lucide-react';

interface AdminPanelProps {
  onBack: () => void;
}

type AdminTab = 'scenarios' | 'events' | 'users';

export function AdminPanel({ onBack }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('scenarios');

  const tabs = [
    { id: 'scenarios' as AdminTab, label: 'Scenarios', icon: Calendar },
    { id: 'events' as AdminTab, label: 'Events', icon: Shield },
    { id: 'users' as AdminTab, label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white rounded-lg transition"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-gray-600 mt-2">Manage scenarios, events, and users</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 px-6 py-4 font-semibold transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5 inline mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'scenarios' && <ScenarioManager />}
            {activeTab === 'events' && <EventManager />}
            {activeTab === 'users' && <UserManager />}
          </div>
        </div>
      </div>
    </div>
  );
}
