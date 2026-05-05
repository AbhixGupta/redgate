'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api-client';
import { formatDateTime, formatDuration, getSeverityColor, getPriorityColor, calculateElapsedTime } from '@/lib/utils';
import type { Session, CreateSessionInput } from '@/types';
import { Clock, Play, Square, AlertCircle, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [recentSessions, setRecentSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [elapsedTime, setElapsedTime] = useState('0 min');
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<CreateSessionInput>({
    caseNumber: '',
    accountName: '',
    severity: 'Sev 3',
  });

  // Load active session and recent sessions
  useEffect(() => {
    loadData();
  }, []);

  // Update elapsed time every minute
  useEffect(() => {
    if (!activeSession) return;

    const updateElapsed = () => {
      setElapsedTime(calculateElapsedTime(activeSession.startTime));
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [activeSession]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [activeRes, recentRes] = await Promise.all([
        apiClient.getActiveSession(),
        apiClient.getMySessions({ status: 'completed', limit: 5 }),
      ]);

      setActiveSession(activeRes.session);
      setRecentSessions(recentRes.sessions);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsStarting(true);

    try {
      const res = await apiClient.startSession(formData);
      setActiveSession(res.session);
      setFormData({ caseNumber: '', accountName: '', severity: 'Sev 3' });
    } catch (err: any) {
      setError(err.message || 'Failed to start session');
    } finally {
      setIsStarting(false);
    }
  };

  const handleEndSession = async () => {
    if (!activeSession) return;

    setIsEnding(true);
    try {
      await apiClient.endSession(activeSession.id);
      setActiveSession(null);
      loadData(); // Reload to show new session in recent list
    } catch (err: any) {
      setError(err.message || 'Failed to end session');
    } finally {
      setIsEnding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
        <p className="text-purple-100">
          {activeSession
            ? 'You have an active session running'
            : 'Start tracking your support sessions'}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Session */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              Active Session
            </h2>
            {activeSession && (
              <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-green-600 dark:bg-green-400 animate-pulse" />
                Live
              </span>
            )}
          </div>

          {activeSession ? (
            <div className="space-y-4">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Case Number</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {activeSession.caseNumber}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Account</p>
                  <p className="text-gray-900 dark:text-white">{activeSession.accountName}</p>
                </div>
                <div className="flex gap-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Severity</p>
                    <span className={`inline-block px-3 py-1 rounded-lg text-sm font-medium ${getSeverityColor(activeSession.severity)}`}>
                      {activeSession.severity}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Priority</p>
                    <span className={`inline-block px-3 py-1 rounded-lg text-sm font-medium ${getPriorityColor(activeSession.priority)}`}>
                      {activeSession.priority}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Started</p>
                  <p className="text-gray-900 dark:text-white">
                    {formatDateTime(activeSession.startTime)}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-950 rounded-xl p-4 text-center">
                  <p className="text-sm text-purple-600 dark:text-purple-400 mb-1">Elapsed Time</p>
                  <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                    {elapsedTime}
                  </p>
                </div>
              </div>

              <button
                onClick={handleEndSession}
                disabled={isEnding}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Square className="w-5 h-5" />
                {isEnding ? 'Ending Session...' : 'End Session'}
              </button>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No active session. Start one using the form →
            </p>
          )}
        </div>

        {/* Start Session Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
            <Play className="w-5 h-5 text-purple-600" />
            Start New Session
          </h2>

          <form onSubmit={handleStartSession} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Case Number *
              </label>
              <input
                type="text"
                value={formData.caseNumber}
                onChange={(e) => setFormData({ ...formData, caseNumber: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all"
                placeholder="e.g., CASE-12345"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Account Name *
              </label>
              <input
                type="text"
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all"
                placeholder="e.g., Acme Corp"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Severity
              </label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all"
              >
                <option value="Sev 1">Sev 1</option>
                <option value="Sev 2">Sev 2</option>
                <option value="Sev 3">Sev 3</option>
                <option value="Sev 4">Sev 4</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isStarting || !!activeSession}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              {isStarting ? 'Starting...' : activeSession ? 'Session Already Active' : 'Start Session'}
            </button>
          </form>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          Recent Completed Sessions
        </h2>

        {recentSessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Case
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Account
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Severity
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Started
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Duration
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                      {session.caseNumber}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {session.accountName}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${getSeverityColor(session.severity)}`}>
                        {session.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {formatDateTime(session.startTime)}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                      {formatDuration(session.duration)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No completed sessions yet. Start tracking to see your history!
          </p>
        )}
      </div>
    </div>
  );
}
