'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { formatDuration, formatDate } from '@/lib/utils';
import type { UserAnalytics, SeverityBreakdown, PriorityBreakdown } from '@/types';
import { TrendingUp, Calendar, Clock, Award, BarChart3, AlertCircle } from 'lucide-react';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [severityBreakdown, setSeverityBreakdown] = useState<SeverityBreakdown[]>([]);
  const [priorityBreakdown, setPriorityBreakdown] = useState<PriorityBreakdown[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      setError('');

      const [analyticsRes, severityRes, priorityRes] = await Promise.all([
        apiClient.getMyAnalytics(),
        apiClient.getSeverityBreakdown(),
        apiClient.getPriorityBreakdown(),
      ]);

      setAnalytics(analyticsRes.analytics);
      setSeverityBreakdown(severityRes.breakdown);
      setPriorityBreakdown(priorityRes.breakdown);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
      </div>
    );
  }

  if (!analytics) return null;

  const maxDailyMinutes = Math.max(...analytics.dailyBreakdown.map((d) => d.totalMinutes), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Analytics</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Track your performance and productivity
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-blue-100 text-sm mb-1">Today</p>
            <p className="text-3xl font-bold mb-1">{analytics.today.sessionCount}</p>
            <p className="text-blue-100 text-sm">
              {formatDuration(analytics.today.totalMinutes)}
            </p>
          </div>
        </div>

        {/* This Week */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-purple-100 text-sm mb-1">This Week</p>
            <p className="text-3xl font-bold mb-1">{analytics.week.sessionCount}</p>
            <p className="text-purple-100 text-sm">
              {formatDuration(analytics.week.totalMinutes)}
            </p>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-indigo-100 text-sm mb-1">This Month</p>
            <p className="text-3xl font-bold mb-1">{analytics.month.sessionCount}</p>
            <p className="text-indigo-100 text-sm">
              {formatDuration(analytics.month.totalMinutes)}
            </p>
          </div>
        </div>

        {/* Average Duration */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-green-100 text-sm mb-1">Avg Duration</p>
            <p className="text-3xl font-bold mb-1">{formatDuration(analytics.averageDuration)}</p>
            <p className="text-green-100 text-sm">per session</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Breakdown Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Daily Breakdown (Last 7 Days)
          </h2>

          {analytics.dailyBreakdown.length > 0 ? (
            <div className="space-y-3">
              {analytics.dailyBreakdown.map((day) => (
                <div key={day.date}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {formatDate(day.date)}
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {day.sessionCount} sessions • {formatDuration(day.totalMinutes)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${(day.totalMinutes / maxDailyMinutes) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No data available
            </p>
          )}
        </div>

        {/* Top Accounts */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Top Accounts
            </h2>
          </div>

          {analytics.topAccounts.length > 0 ? (
            <div className="space-y-3">
              {analytics.topAccounts.map((account, index) => (
                <div
                  key={account.accountName}
                  className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {account.accountName}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {account.sessionCount} sessions
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatDuration(account.totalMinutes)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No account data available
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Severity Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Severity Breakdown
          </h2>

          {severityBreakdown.length > 0 ? (
            <div className="space-y-4">
              {severityBreakdown.map((item) => (
                <div key={item.severity}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {item.severity}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {item.sessionCount} sessions ({item.percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatDuration(item.totalMinutes)} total time
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No severity data available
            </p>
          )}
        </div>

        {/* Priority Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Priority Breakdown
          </h2>

          {priorityBreakdown.length > 0 ? (
            <div className="space-y-4">
              {priorityBreakdown.map((item) => (
                <div key={item.priority}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white capitalize">
                      {item.priority}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {item.sessionCount} sessions ({item.percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.priority === 'escalated'
                          ? 'bg-gradient-to-r from-red-600 to-orange-600'
                          : 'bg-gradient-to-r from-blue-600 to-cyan-600'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatDuration(item.totalMinutes)} total time
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No priority data available
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
