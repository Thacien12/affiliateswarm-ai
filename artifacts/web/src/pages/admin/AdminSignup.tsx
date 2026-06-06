import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, UserPlus } from 'lucide-react';

export function AdminSignup() {
  const [, navigate] = useLocation();
  const { refetch } = useAuth();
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
      if (r.ok) { await refetch(); navigate('/admin/dashboard'); }
      else setError(data.error ?? 'Signup failed. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };

  const inp = (key: keyof typeof form) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value })) });
  const cls = "w-full bg-[#0B1426] border border-[#1E3A6E] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#F4B942]/70 transition-colors text-sm";

  return (
    <div className="min-h-screen bg-[#0B1426] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/"><span className="text-[#F4B942] text-2xl font-bold tracking-tight">AFFILIATESWARM</span><span className="text-white text-2xl font-light ml-1">AI</span></Link>
        </div>
        <div className="bg-[#162040] border border-[#1E3A6E] rounded-2xl p-8 shadow-2xl">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-white">Create Admin Account</h1>
            <p className="text-sm text-gray-400 mt-1.5">Authorized team members only.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label><input type="text" autoComplete="name" placeholder="Jane Smith" {...inp('fullName')} className={cls} /></div>
            <div><label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label><input type="email" autoComplete="email" placeholder="admin@example.com" {...inp('email')} className={cls} /></div>
            <div><label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative"><input type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="Min. 8 characters" {...inp('password')} className={cls + " pr-11"} /><button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-300 mb-1.5">Confirm Password</label>
              <div className="relative"><input type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat password" {...inp('confirmPassword')} className={cls + " pr-11"} /><button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-300 mb-1.5">Admin Invite Code</label><input type="password" autoComplete="off" placeholder="Enter your team invite code" {...inp('inviteCode')} className={cls} /></div>
            {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-[#F4B942] hover:bg-[#F4B942]/90 disabled:opacity-60 text-[#0B1426] font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-sm mt-2">
              <UserPlus size={16} />{loading ? 'Creating account…' : 'Create Admin Account'}
            </button>
          </form>
          <div className="mt-6 text-center text-xs text-gray-500">Already have an account? <Link href="/admin/signin" className="text-[#F4B942] hover:underline font-medium">Sign in</Link></div>
        </div>
        <div className="mt-6 text-center"><Link href="/" className="text-xs text-gray-600 hover:text-gray-400">← Back to public site</Link></div>
      </div>
    </div>
  );
}
