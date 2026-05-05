'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterPage() {
  const router = useRouter();
  const { register, error, isLoading, clearError } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    name: '',
    password: '',
    confirmPassword: '',
    team: '',
  });

  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }

    // Validate password strength
    if (formData.password.length < 6) {
      setValidationError('Password must be at least 6 characters long');
      return;
    }

    try {
      const { confirmPassword, ...registerData } = formData;
      await register(registerData);
      router.push('/');
    } catch (err) {
      // Error is handled by the auth store
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const displayError = error || validationError;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
          {/* Header */}
          <div className="bg-white dark:bg-slate-800 px-8 py-12 text-center border-b border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-2xl">R</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
              Create Account
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Join the RedGate team
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5">
            {/* Error Message */}
            {displayError && (
              <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3 shadow-soft">
                <p className="text-sm text-red-700 dark:text-red-400">
                  {displayError}
                </p>
              </div>
            )}

            {/* Username Field */}
            <div className="space-y-2">
              <label
                htmlFor="username"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                autoComplete="username"
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-100 placeholder-charcoal-400 dark:placeholder-charcoal-500 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-4 focus:ring-gold-500/20 outline-none transition-all duration-200"
                placeholder="Choose a username"
              />
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-100 placeholder-charcoal-400 dark:placeholder-charcoal-500 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-4 focus:ring-gold-500/20 outline-none transition-all duration-200"
                placeholder="your.email@company.com"
              />
            </div>

            {/* Full Name Field */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                autoComplete="name"
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-100 placeholder-charcoal-400 dark:placeholder-charcoal-500 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-4 focus:ring-gold-500/20 outline-none transition-all duration-200"
                placeholder="Your full name"
              />
            </div>

            {/* Team Field */}
            <div className="space-y-2">
              <label
                htmlFor="team"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Team <span className="text-charcoal-400 dark:text-cream-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                id="team"
                name="team"
                value={formData.team}
                onChange={handleChange}
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-100 placeholder-charcoal-400 dark:placeholder-charcoal-500 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-4 focus:ring-gold-500/20 outline-none transition-all duration-200"
                placeholder="Engineering, Support, etc."
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="new-password"
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-100 placeholder-charcoal-400 dark:placeholder-charcoal-500 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-4 focus:ring-gold-500/20 outline-none transition-all duration-200"
                placeholder="At least 6 characters"
              />
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                autoComplete="new-password"
                className="w-full px-5 py-3.5 rounded-2xl border-2 border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-100 placeholder-charcoal-400 dark:placeholder-charcoal-500 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-4 focus:ring-gold-500/20 outline-none transition-all duration-200"
                placeholder="Confirm your password"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-charcoal-800 hover:bg-charcoal-900 disabled:bg-charcoal-400 dark:bg-charcoal-700 dark:hover:bg-charcoal-600 dark:disabled:bg-charcoal-500 text-white font-bold py-4 px-6 rounded-2xl shadow-card hover:shadow-card-hover transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-200 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>

            {/* Login Link */}
            <div className="text-center pt-4">
              <p className="text-sm text-charcoal-600 dark:text-cream-400">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-bold text-gold-600 dark:text-gold-400 hover:text-gold-700 dark:hover:text-gold-300 transition-colors"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-charcoal-600 dark:text-cream-400 font-medium">
            RedGate Session Tracker v2.0
          </p>
        </div>
      </div>
    </div>
  );
}
