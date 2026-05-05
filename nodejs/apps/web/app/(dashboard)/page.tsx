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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto" />
          <p className="text-slate-600 dark:text-slate-300">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-card border border-slate-200 dark:border-slate-700">
        <h1 className="text-3xl font-bold mb-2 text-slate-900 dark:text-slate-50">
          Good Morning, {user?.name}!
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          {activeSession
            ? 'You have an active session running'
            : 'Start tracking your support sessions'}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-2xl px-5 py-4 flex items-start gap-3 shadow-soft">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Session */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-card p-8 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Clock className="w-6 h-6 text-teal-500" />
              Active Session
            </h2>
            {activeSession && (
              <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 text-sm font-semibold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400 animate-pulse" />
                Live
              </span>
            )}
          </div>

          {activeSession ? (
            <div className="space-y-5">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Case Number</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-slate-50">
                    {activeSession.caseNumber}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Account</p>
                  <p className="text-lg text-slate-900 dark:text-slate-50">{activeSession.accountName}</p>
                </div>
                <div className="flex gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Severity</p>
                    <span className={`inline-block px-4 py-2 rounded-xl text-sm font-semibold shadow-sm ${getSeverityColor(activeSession.severity)}`}>
                      {activeSession.severity}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Priority</p>
                    <span className={`inline-block px-4 py-2 rounded-xl text-sm font-semibold shadow-sm ${getPriorityColor(activeSession.priority)}`}>
                      {activeSession.priority}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Started</p>
                  <p className="text-slate-900 dark:text-slate-50">
                    {formatDateTime(activeSession.startTime)}
                  </p>
                </div>
                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-2xl p-6 text-center shadow-soft border border-teal-100 dark:border-teal-800">
                  <p className="text-sm font-semibold text-teal-700 dark:text-teal-400 mb-2">Elapsed Time</p>
                  <p className="text-4xl font-bold text-teal-600 dark:text-teal-300">
                    {elapsedTime}
                  </p>
                </div>
              </div>

              <button
                onClick={handleEndSession}
                disabled={isEnding}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-bold py-4 px-6 rounded-2xl shadow-card hover:shadow-card-hover transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Square className="w-5 h-5" />
                {isEnding ? 'Ending Session...' : 'End Session'}
              </button>
            </div>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 text-center py-12">
              No active session. Start one using the form →
            </p>
          )}
        </div>

        {/* Start Session Form */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-card p-8 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-6">
            <Play className="w-6 h-6 text-teal-500" />
            Start New Session
          </h2>

          <form onSubmit={handleStartSession} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Case Number *
              </label>
              <input
                type="text"
                value={formData.caseNumber}
                onChange={(e) => setFormData({ ...formData, caseNumber: e.target.value })}
                required
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 outline-none transition-all"
                placeholder="e.g., CASE-12345"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Account Name *
              </label>
              <input
                type="text"
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                required
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 outline-none transition-all"
                placeholder="e.g., Acme Corp"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Severity
              </label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 outline-none transition-all"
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
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-slate-400 dark:bg-teal-600 dark:hover:bg-teal-700 dark:disabled:bg-slate-500 text-white font-bold py-4 px-6 rounded-2xl shadow-card hover:shadow-card-hover transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              {isStarting ? 'Starting...' : activeSession ? 'Session Already Active' : 'Start Session'}
            </button>
          </form>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-card p-8 border border-slate-200 dark:border-slate-700">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-teal-500" />
          Recent Completed Sessions
        </h2>

        {recentSessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-200 dark:border-slate-700">
                  <th className="text-left py-4 px-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                    Case
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                    Account
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                    Severity
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                    Started
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                    Duration
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="py-4 px-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {session.caseNumber}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600 dark:text-slate-300">
                      {session.accountName}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-block px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm ${getSeverityColor(session.severity)}`}>
                        {session.severity}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600 dark:text-slate-300">
                      {formatDateTime(session.startTime)}
                    </td>
                    <td className="py-4 px-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {formatDuration(session.duration)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-500 dark:text-slate-400 text-center py-12">
            No completed sessions yet. Start tracking to see your history!
          </p>
        )}
      </div>
    </div>
  );
}
