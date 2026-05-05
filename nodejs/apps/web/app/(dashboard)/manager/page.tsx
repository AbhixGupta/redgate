'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { formatDateTime, formatDuration, getSeverityColor, getPriorityColor, getStatusColor } from '@/lib/utils';
import type { Session, TeamAnalytics, SessionFilters } from '@/types';
import {
  Users,
  TrendingUp,
  AlertCircle,
  Filter,
  Download,
  MessageSquare,
  X,
  Save,
  Activity,
  Award
} from 'lucide-react';

export default function ManagerPage() {
  const [analytics, setAnalytics] = useState<TeamAnalytics | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'normal' | 'escalated'>('all');

  // Comment modal
  const [commentingSession, setCommentingSession] = useState<Session | null>(null);
  const [comment, setComment] = useState('');
  const [isSavingComment, setIsSavingComment] = useState(false);

  // Export
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    loadSessions();
  }, [statusFilter, priorityFilter]);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      setError('');

      const res = await apiClient.getManagerDashboard();
      setAnalytics(res.analytics);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSessions = async () => {
    try {
      const filters: SessionFilters = { limit: 100 };
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (priorityFilter !== 'all') filters.priority = priorityFilter;

      const res = await apiClient.getAllSessions(filters);
      setSessions(res.sessions);
    } catch (err: any) {
      setError(err.message || 'Failed to load sessions');
    }
  };

  const handleAddComment = (session: Session) => {
    setCommentingSession(session);
    setComment(session.managerComment || '');
  };

  const handleSaveComment = async () => {
    if (!commentingSession) return;

    try {
      setIsSavingComment(true);
      await apiClient.addManagerComment(commentingSession.id, comment);
      setCommentingSession(null);
      setComment('');
      loadSessions();
    } catch (err: any) {
      setError(err.message || 'Failed to save comment');
    } finally {
      setIsSavingComment(false);
    }
  };

  const handleExport = async (type: 'csv' | 'excel' | 'pdf') => {
    try {
      setIsExporting(true);
      setError('');

      const filters: SessionFilters = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (priorityFilter !== 'all') filters.priority = priorityFilter;

      let blob: Blob;
      let filename: string;

      if (type === 'csv') {
        blob = await apiClient.exportSessionsCSV(filters);
        filename = `sessions_${new Date().toISOString().split('T')[0]}.csv`;
      } else if (type === 'excel') {
        blob = await apiClient.exportSessionsExcel(filters);
        filename = `sessions_${new Date().toISOString().split('T')[0]}.xlsx`;
      } else {
        blob = await apiClient.exportAnalyticsPDF();
        filename = `analytics_${new Date().toISOString().split('T')[0]}.pdf`;
      }

      apiClient.downloadBlob(blob, filename);
    } catch (err: any) {
      setError(err.message || `Failed to export ${type.toUpperCase()}`);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading manager dashboard...</p>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manager Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Team oversight and performance management
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('csv')}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900 font-medium transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            onClick={() => handleExport('excel')}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900 font-medium transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900 font-medium transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            PDF Report
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
          <button onClick={() => setError('')} className="text-red-600 dark:text-red-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-green-100 text-sm mb-1">Active Sessions</p>
            <p className="text-4xl font-bold">{analytics.activeSessions}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-red-100 text-sm mb-1">Escalated Cases</p>
            <p className="text-4xl font-bold">{analytics.escalatedCount}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-purple-100 text-sm mb-1">Total Teams</p>
            <p className="text-4xl font-bold">{analytics.teamStats.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Performance */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Team Performance
            </h2>
          </div>

          {analytics.teamStats.length > 0 ? (
            <div className="space-y-4">
              {analytics.teamStats.map((team) => (
                <div
                  key={team.team}
                  className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {team.team || 'No Team'}
                    </h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {team.memberCount} members
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Sessions</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {team.sessionCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Time</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatDuration(team.totalMinutes)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Avg Duration</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatDuration(team.averageDuration)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No team data available
            </p>
          )}
        </div>

        {/* Top Performers */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Top Performers
            </h2>
          </div>

          {analytics.topPerformers.length > 0 ? (
            <div className="space-y-3">
              {analytics.topPerformers.slice(0, 10).map((performer, index) => (
                <div
                  key={performer.userId}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700"
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm text-white ${
                      index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                      index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-500' :
                      index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600' :
                      'bg-gradient-to-r from-purple-600 to-indigo-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {performer.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {performer.team || 'No Team'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {performer.sessionCount} sessions
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDuration(performer.totalMinutes)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No performer data available
            </p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filter Team Sessions</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all"
            >
              <option value="all">All Sessions</option>
              <option value="active">Active Only</option>
              <option value="completed">Completed Only</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all"
            >
              <option value="all">All Priorities</option>
              <option value="normal">Normal</option>
              <option value="escalated">Escalated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Team Sessions Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            All Team Sessions ({sessions.length})
          </h2>
        </div>

        {sessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    User
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Team
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Case
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Account
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Severity
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Priority
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Status
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Duration
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">
                      {session.userName}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                      {session.userTeam || 'N/A'}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900 dark:text-white">
                      {session.caseNumber}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                      {session.accountName}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${getSeverityColor(session.severity)}`}>
                        {session.severity}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${getPriorityColor(session.priority)}`}>
                        {session.priority}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(session.status)}`}>
                        {session.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">
                      {formatDuration(session.duration)}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleAddComment(session)}
                        className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors"
                        title="Add Comment"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No sessions found with current filters</p>
          </div>
        )}
      </div>

      {/* Comment Modal */}
      {commentingSession && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">Add Manager Comment</h3>
              <button
                onClick={() => setCommentingSession(null)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">User</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{commentingSession.userName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Case Number</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{commentingSession.caseNumber}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Manager Comment
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all resize-none"
                  placeholder="Add your feedback or notes..."
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 rounded-b-2xl flex items-center justify-end gap-3">
              <button
                onClick={() => setCommentingSession(null)}
                className="px-6 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveComment}
                disabled={isSavingComment || !comment.trim()}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-medium transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isSavingComment ? 'Saving...' : 'Save Comment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
