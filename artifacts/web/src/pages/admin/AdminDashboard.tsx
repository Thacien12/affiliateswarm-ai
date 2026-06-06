import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { Network, FileText, Users, BarChart, Link as LinkIcon, Search, CheckSquare, LogOut, Plus, TrendingUp, Zap, Shield, Settings, LayoutDashboard } from 'lucide-react';

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const { getDashboardStats, content, agents } = useApp();
  const [, navigate] = useLocation();
  const stats = getDashboardStats();
  const pendingApprovals = content.filter(c => c.status === 'draft').length;
  const runningAgents = agents.filter(a => a.status === 'running').length;
  const handleLogout = async () => { await logout(); navigate('/'); };

  const STAT_CARDS = [
    { label: 'Campaigns', value: stats.totalCampaigns, icon: Network, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Content Pieces', value: stats.totalPosts, icon: FileText, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Affiliate Links', value: stats.totalLinks, icon: LinkIcon, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Pending Approvals', value: pendingApprovals, icon: CheckSquare, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    { label: 'Est. Clicks', value: stats.estimatedClicks, icon: TrendingUp, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { label: 'Est. Revenue', value: `$${stats.estimatedRevenue.toFixed(2)}`, icon: BarChart, color: 'text-[#F4B942]', bg: 'bg-[#F4B942]/10' },
    { label: 'Agent Tasks', value: agents.length, icon: Zap, color: 'text-pink-400', bg: 'bg-pink-400/10' },
    { label: 'Active Agents', value: runningAgents, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  ];
  const QUICK = [
    { label: 'New Campaign', href: '/campaigns/new', icon: Plus, primary: true },
    { label: 'Generate Link', href: '/links', icon: LinkIcon, primary: false },
    { label: 'Product Scout', href: '/product-scout', icon: Search, primary: false },
    { label: 'Review Approvals', href: '/approvals', icon: CheckSquare, primary: false },
    { label: 'Create Content', href: '/content', icon: FileText, primary: false },
    { label: 'Open Analytics', href: '/analytics', icon: BarChart, primary: false },
  ];
  const NAV = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Campaigns', href: '/campaigns', icon: Network },
    { label: 'Content', href: '/content', icon: FileText },
    { label: 'AI Agents', href: '/agents', icon: Users },
    { label: 'Analytics', href: '/analytics', icon: BarChart },
    { label: 'Product Scout', href: '/product-scout', icon: Search },
    { label: 'Approvals', href: '/approvals', icon: CheckSquare },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0B1426] text-white">
      <header className="bg-[#162040] border-b border-[#1E3A6E] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield size={20} className="text-[#F4B942]" />
          <div><h1 className="text-sm font-bold">Admin Control Center</h1><p className="text-xs text-gray-400">AffiliateSwarm AI</p></div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block"><p className="text-sm font-medium">{user?.fullName}</p><p className="text-xs text-gray-400">{user?.email}</p></div>
          <span className="text-xs bg-[#F4B942]/20 text-[#F4B942] px-2 py-0.5 rounded-full font-medium capitalize">{user?.role}</span>
          <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"><LogOut size={14} /> Logout</button>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div><h2 className="text-3xl font-bold">Welcome, {user?.fullName?.split(' ')[0]} 👋</h2><p className="text-gray-400 mt-1">Here's what's happening across your affiliate marketing operations.</p></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-[#162040] border border-[#1E3A6E] rounded-xl p-5">
              <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}><Icon size={18} className={color} /></div>
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {QUICK.map(({ label, href, icon: Icon, primary }) => (
              <Link key={href} href={href} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all hover:opacity-90 ${primary ? 'bg-[#F4B942] text-[#0B1426]' : 'bg-[#162040] border border-[#1E3A6E] text-white hover:border-[#F4B942]/40'}`}>
                <Icon size={16} /> {label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Management Sections</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {NAV.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} className="bg-[#162040] border border-[#1E3A6E] hover:border-[#F4B942]/40 flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm text-gray-300 hover:text-white transition-all">
                <Icon size={15} className="text-gray-500" /> {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
