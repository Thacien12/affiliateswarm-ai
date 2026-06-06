import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, LogIn, Shield, Zap, Lock, BarChart3, Users } from 'lucide-react';

const FEATURES = [
  { icon: Shield, label: 'Secure Vault', desc: 'AES-256 encrypted credential storage' },
  { icon: Zap, label: 'AI Agents', desc: 'Automate scouting, content & publishing' },
  { icon: BarChart3, label: 'Analytics', desc: 'Real-time revenue & traffic insights' },
  { icon: Users, label: 'Agent Training', desc: 'Configure AI tone, actions & limits' },
];

export function AdminSignin() {
  const [, navigate] = useLocation();
  const { refetch, setToken } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required.'); return; }
    setLoading(true);
    try {
      const r = await fetch('/api/auth/admin/signin', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await r.json();
      if (r.ok) { if (data.token) setToken(data.token); await refetch(); navigate('/dashboard'); }
      else setError(data.error ?? 'Invalid email or password.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0B1426] flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-between bg-gradient-to-br from-[#0D1B3E] via-[#0B1426] to-[#111D3C] border-r border-[#1E3A6E] px-12 py-12 relative overflow-hidden">
        {/* Decorative rings */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full border border-[#F4B942]/5 pointer-events-none" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full border border-[#F4B942]/8 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full border border-[#1E3A6E]/40 translate-x-1/3 translate-y-1/3 pointer-events-none" />

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 z-10">
          <div className="w-8 h-8 bg-[#F4B942] rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-[#0B1426]" />
          </div>
          <span className="text-[#F4B942] font-bold tracking-tight">AFFILIATESWARM</span>
          <span className="text-white font-light">AI</span>
        </Link>

        {/* Hero text */}
        <div className="z-10 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#F4B942]/10 border border-[#F4B942]/20 rounded-full px-3 py-1 text-xs text-[#F4B942] font-medium mb-4">
              <Lock size={11} />
              Admin Control Center
            </div>
            <h1 className="text-3xl font-bold text-white leading-snug">
              Manage your affiliate<br />
              empire from one place
            </h1>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              AI-powered agents that scout products, generate content, and publish across platforms — all on autopilot.
            </p>
          </div>

          <div className="space-y-3">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#162040] border border-[#1E3A6E] flex items-center justify-center shrink-0">
                  <Icon size={14} className="text-[#F4B942]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-600 z-10">© 2025 AffiliateSwarm AI. All rights reserved.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Mobile logo */}
        <div className="lg:hidden text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-7 h-7 bg-[#F4B942] rounded-lg flex items-center justify-center">
              <Zap size={13} className="text-[#0B1426]" />
            </div>
            <span className="text-[#F4B942] font-bold tracking-tight">AFFILIATESWARM</span>
            <span className="text-white font-light">AI</span>
          </Link>
        </div>

        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="mb-8">
            <div className="w-12 h-12 bg-[#F4B942]/10 border border-[#F4B942]/20 rounded-xl flex items-center justify-center mb-5">
              <Shield size={22} className="text-[#F4B942]" />
            </div>
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-sm text-gray-400 mt-1">Sign in to your admin account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email address</label>
              <input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="admin@example.com"
                className="w-full bg-[#162040] border border-[#1E3A6E] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#F4B942]/60 focus:ring-1 focus:ring-[#F4B942]/20 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full bg-[#162040] border border-[#1E3A6E] rounded-xl px-4 py-3 pr-11 text-white placeholder-gray-600 focus:outline-none focus:border-[#F4B942]/60 focus:ring-1 focus:ring-[#F4B942]/20 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 text-sm text-red-400 flex items-start gap-2">
                <span className="mt-0.5 shrink-0">⚠</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#F4B942] hover:bg-[#F4B942]/90 active:scale-[0.99] disabled:opacity-60 text-[#0B1426] font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition-all mt-2 shadow-lg shadow-[#F4B942]/20"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-[#0B1426]/30 border-t-[#0B1426] rounded-full animate-spin" />Signing in…</>
              ) : (
                <><LogIn size={15} />Sign In</>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#1E3A6E] text-center text-xs text-gray-500">
            Need an account?{' '}
            <Link href="/admin/signup" className="text-[#F4B942] hover:text-[#F4B942]/80 font-semibold transition-colors">
              Create admin account
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">
              ← Back to public site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
