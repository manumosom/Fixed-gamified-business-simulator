import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export function UserManager() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProfiles(data || []);
    } catch (error) {
      console.error('Error loading profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = async (id: string, currentRole: string) => {
    if (!confirm('Are you sure you want to change this user\'s role?')) return;

    const newRole = currentRole === 'admin' ? 'student' : 'admin';

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', id);

      if (error) throw error;
      loadProfiles();
    } catch (error) {
      console.error('Error updating role:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
        <p className="text-gray-600">{profiles.length} total users</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Username</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Role</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Level</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Experience</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Joined</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {profiles.map((profile) => (
              <tr key={profile.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{profile.username}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    profile.role === 'admin'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {profile.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-gray-900">{profile.level}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-gray-600">{profile.total_experience} XP</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-gray-600">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleRole(profile.id, profile.role)}
                    className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition"
                  >
                    Toggle Role
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {profiles.length === 0 && (
        <div className="text-center py-12 text-gray-600">
          No users found
        </div>
      )}
    </div>
  );
}
