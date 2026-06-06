import React from 'react';
import { Link, useLocation } from 'wouter';
import {
  LayoutDashboard, FileText, Link as LinkIcon, BarChart, Settings, Users,
  Network, ListVideo, Send, Search, Lock, Wifi, CheckSquare, Brain, ChevronDown, ChevronRight, LogOut
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/campaigns', label: 'Campaigns', icon: Network },
  { href: '/content', label: 'Content', icon: FileText },
  { href: '/agents', label: 'AI Agents', icon: Users },
  { href: '/analytics', label: 'Analytics', icon: BarChart },
  { href: '/links', label: 'Links', icon: LinkIcon },
  { href: '/programs', label: 'Programs', icon: ListVideo },
  { href: '/publishing', label: 'Publishing', icon: Send },
];

const AGENT_NAV = [
  { href: '/product-scout', label: 'Product Scout', icon: Search },
  { href: '/approvals', label: 'Approval Center', icon: CheckSquare },
  { href: '/agent-training', label: 'Agent Training', icon: Brain },
];

const PLATFORM_NAV = [
  { href: '/credentials', label: 'Credential Vault', icon: Lock },
  { href: '/social', label: 'Social Connections', icon: Wifi },
  { href: '/settings', label: 'Settings', icon: Settings },
];

function NavSection({ title, items, location }: { title: string; items: typeof NAV_ITEMS; location: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors"
      >
        {title}
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
      </button>
      {open && (
        <div className="mt-1 space-y-0.5">
          {items.map(item => {
            const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                }`}
              >
                <Icon size={16} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    setLocation('/');
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <div className="w-60 bg-card border-r border-border flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-border">
          <h1 className="text-lg font-bold text-primary tracking-tight leading-tight">AffiliateSwarm AI</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Command Center</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          <NavSection title="Core" items={NAV_ITEMS} location={location} />
          <NavSection title="AI Agents" items={AGENT_NAV} location={location} />
          <NavSection title="Platform" items={PLATFORM_NAV} location={location} />
        </nav>

        <div className="px-3 py-3 border-t border-border space-y-2">
          {user && (
            <div className="px-2">
              <div className="text-sm font-medium text-foreground truncate">{user.fullName}</div>
              <div className="text-xs text-muted-foreground truncate">{user.email}</div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors"
          >
            <LogOut size={16} />
            <span className="font-medium text-sm">Log out</span>
          </button>
          <div className="text-xs text-muted-foreground text-center">v2.0.0 Pro</div>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-background">
        {children}
      </div>
    </div>
  );
}
