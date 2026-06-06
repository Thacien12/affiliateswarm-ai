import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, LogIn } from 'lucide-react';

export function AdminSignin() {
  const [, navigate] = useLocation();
  const { refetch } = useAuth();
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
      if (r.ok) { await refetch(); navigate('/admin/dashboard'); }
      else setError(data.error ?? 'Invalid email or password.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0B1426] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/"><span className="text-[#F4B942] text-2xl font-bold tracking-tight">AFFILIATESWARM</span><span className="text-white text-2xl font-light ml-1">AI</span></Link>
        </div>
        <div className="bg-[#162040] border border-[#1E3A6E] rounded-2xl p-8 shadow-2xl">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-white">Admin Sign In</h1>
            <p className="text-sm text-gray-400 mt-1.5">Access your AffiliateSwarm AI control center.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <input type="email" autoComplete="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="admin@example.com" className="w-full bg-[#0B1426] border border-[#1E3A6E] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#F4B942]/70 transition-colors text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" className="w-full bg-[#0B1426] border border-[#1E3A6E] rounded-xl px-4 py-3 pr-11 text-white placeholder-gray-600 focus:outline-none focus:border-[#F4B942]/70 transition-colors text-sm" />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
            </div>
            {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-[#F4B942] hover:bg-[#F4B942]/90 disabled:opacity-60 text-[#0B1426] font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-sm">
              <LogIn size={16} />{loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
          <div className="mt-6 text-center text-xs text-gray-500">
            Need access? <Link href="/admin/signup" className="text-[#F4B942] hover:underline font-medium">Create admin account</Link>
          </div>
        </div>
        <div className="mt-6 text-center"><Link href="/" className="text-xs text-gray-600 hover:text-gray-400">← Back to public site</Link></div>
      </div>
    </div>
  );
}
