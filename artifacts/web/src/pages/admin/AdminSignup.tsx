import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, UserPlus, Shield, Zap, Lock, CheckCircle2 } from 'lucide-react';

const PERKS = [
  'Full AI agent control & scheduling',
  'AES-256 encrypted credential vault',
  'Product Scout with trend scoring',
  'Approval center & publishing queue',
];

export function AdminSignup() {
  const [, navigate] = useLocation();
  const { refetch, setToken } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', inviteCode: '' });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim()) { setError('Full name is required.'); return; }
    if (!form.email) { setError('Email is required.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (!form.inviteCode.trim()) { setError('Admin invite code is required.'); return; }
    setLoading(true);
    try {
      const r = await fetch('/api/auth/admin/signup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ fullName: form.fullName.trim(), email: form.email, password: form.password, confirmPassword: form.confirmPassword, inviteCode: form.inviteCode.trim() }),
      });
      const data = await r.json();
      if (r.ok) { if (data.token) setToken(data.token); await refetch(); navigate('/dashboard'); }
      else setError(data.error ?? 'Signup failed. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };

  const inp = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value })),
  });
  const cls = "w-full bg-[#162040] border border-[#1E3A6E] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#F4B942]/60 focus:ring-1 focus:ring-[#F4B942]/20 transition-all text-sm";
  const label = (text: string) => <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{text}</label>;

  return (
    <div className="min-h-screen bg-[#0B1426] flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-between bg-gradient-to-br from-[#0D1B3E] via-[#0B1426] to-[#111D3C] border-r border-[#1E3A6E] px-12 py-12 relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full border border-[#F4B942]/5 pointer-events-none" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full border border-[#F4B942]/8 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full border border-[#1E3A6E]/40 translate-x-1/3 translate-y-1/3 pointer-events-none" />

        <Link href="/" className="flex items-center gap-2.5 z-10">
          <div className="w-8 h-8 bg-[#F4B942] rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-[#0B1426]" />
          </div>
          <span className="text-[#F4B942] font-bold tracking-tight">AFFILIATESWARM</span>
          <span className="text-white font-light">AI</span>
        </Link>

        <div className="z-10 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#F4B942]/10 border border-[#F4B942]/20 rounded-full px-3 py-1 text-xs text-[#F4B942] font-medium mb-4">
              <Lock size={11} />
              Invite-only access
            </div>
            <h1 className="text-3xl font-bold text-white leading-snug">
              Join your team's<br />
              command center
            </h1>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              You'll need a valid invite code from an existing admin to create your account.
            </p>
          </div>

          <div className="space-y-3">
            {PERKS.map(perk => (
              <div key={perk} className="flex items-center gap-3">
                <CheckCircle2 size={15} className="text-[#F4B942] shrink-0" />
                <p className="text-sm text-gray-300">{perk}</p>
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
          <div className="mb-8">
            <div className="w-12 h-12 bg-[#F4B942]/10 border border-[#F4B942]/20 rounded-xl flex items-center justify-center mb-5">
              <Shield size={22} className="text-[#F4B942]" />
            </div>
            <h2 className="text-2xl font-bold text-white">Create admin account</h2>
            <p className="text-sm text-gray-400 mt-1">Authorized team members only</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              {label('Full Name')}
              <input type="text" autoComplete="name" placeholder="Jane Smith" {...inp('fullName')} className={cls} />
            </div>

            <div>
              {label('Email address')}
              <input type="email" autoComplete="email" placeholder="admin@example.com" {...inp('email')} className={cls} />
            </div>

            <div>
              {label('Password')}
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="Min. 8 characters" {...inp('password')} className={cls + ' pr-11'} />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              {label('Confirm Password')}
              <div className="relative">
                <input type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat password" {...inp('confirmPassword')} className={cls + ' pr-11'} />
                <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              {label('Admin Invite Code')}
              <div className="relative">
                <Lock size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
                <input type="password" autoComplete="off" placeholder="Enter your team invite code" {...inp('inviteCode')} className={cls + ' pl-10'} />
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
                <><div className="w-4 h-4 border-2 border-[#0B1426]/30 border-t-[#0B1426] rounded-full animate-spin" />Creating account…</>
              ) : (
                <><UserPlus size={15} />Create Admin Account</>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#1E3A6E] text-center text-xs text-gray-500">
            Already have an account?{' '}
            <Link href="/admin/signin" className="text-[#F4B942] hover:text-[#F4B942]/80 font-semibold transition-colors">
              Sign in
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
