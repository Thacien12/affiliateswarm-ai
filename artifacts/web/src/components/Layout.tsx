import React from 'react';
import { Link, useLocation } from 'wouter';
import { LayoutDashboard, FileText, Link as LinkIcon, BarChart, Settings, Users, Network, ListVideo, Send } from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/campaigns', label: 'Campaigns', icon: Network },
    { href: '/content', label: 'Content', icon: FileText },
    { href: '/agents', label: 'AI Agents', icon: Users },
    { href: '/analytics', label: 'Analytics', icon: BarChart },
    { href: '/links', label: 'Links', icon: LinkIcon },
    { href: '/programs', label: 'Programs', icon: ListVideo },
    { href: '/publishing', label: 'Publishing', icon: Send },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <div className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary tracking-tight">AffiliateSwarm AI</h1>
          <p className="text-xs text-muted-foreground mt-1">Command Center</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-card-foreground/5 hover:text-foreground'}`}>
                <Icon size={18} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground text-center">v1.0.0 Pro</div>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-background">
        {children}
      </div>
    </div>
  );
}