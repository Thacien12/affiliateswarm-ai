import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Search, Bell, User, Home, Zap, FileText, Users, BarChart, ChevronDown } from 'lucide-react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/pets', label: 'Pets' },
  { href: '/nostalgic-products', label: 'Nostalgic Products' },
  { href: '/blog', label: 'Blog' },
  { href: '/trending', label: 'Trending Products' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

const BOTTOM_NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Campaigns', icon: Zap },
  { href: '/content', label: 'Content', icon: FileText },
  { href: '/agents', label: 'Agents', icon: Users },
  { href: '/analytics', label: 'Analytics', icon: BarChart },
];

const DISCLOSURE = "This website contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-[#0B1426] text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0B1426]/95 backdrop-blur border-b border-[#1E3A6E]">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-white p-1 md:hidden">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="text-[#F4B942] text-lg font-bold tracking-tight leading-none">AFFILIATESWARM</span>
            <span className="text-white text-lg font-light">AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-4">
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${location === link.href ? 'text-[#F4B942]' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex-1 hidden md:block max-w-xs ml-auto">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input placeholder="Search products, topics…" className="w-full bg-[#162040] border border-[#1E3A6E] rounded-full pl-8 pr-4 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F4B942]/50" />
            </div>
          </div>

          <div className="ml-auto md:ml-3 flex items-center gap-2">
            <button className="text-gray-400 hover:text-white p-1.5 relative hidden md:block">
              <Bell size={18} />
              <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-[#F4B942] rounded-full" />
            </button>
            <Link
              href="/admin/signin"
              className="flex items-center gap-1.5 bg-[#F4B942] hover:bg-[#F4B942]/90 text-[#0B1426] font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors shrink-0"
            >
              <User size={13} />
              <span>Admin</span>
            </Link>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input placeholder="Search trending products, topics, or niches…" className="w-full bg-[#162040] border border-[#1E3A6E] rounded-full pl-8 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F4B942]/50" />
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-[#162040] border-t border-[#1E3A6E] px-4 py-3 space-y-1">
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5">
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Global disclosure */}
      <div className="bg-[#162040]/50 border-b border-[#1E3A6E] px-4 py-2 text-center">
        <p className="text-xs text-gray-500">{DISCLOSURE}</p>
      </div>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">
        {children}
      </main>

      {/* Footer */}
      <footer className="hidden md:block bg-[#162040] border-t border-[#1E3A6E] py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-[#F4B942] mb-3">AffiliateSwarm AI</h3>
            <p className="text-sm text-gray-400 leading-relaxed">AI-powered affiliate marketing for creators, bloggers, and content entrepreneurs.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Niches</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <Link href="/pets" className="block hover:text-white">Pets</Link>
              <Link href="/nostalgic-products" className="block hover:text-white">Nostalgic Products</Link>
              <Link href="/blog" className="block hover:text-white">Blog</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Company</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <Link href="/about" className="block hover:text-white">About</Link>
              <Link href="/contact" className="block hover:text-white">Contact</Link>
              <Link href="/affiliate-disclosure" className="block hover:text-white">Affiliate Disclosure</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Legal</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <Link href="/privacy-policy" className="block hover:text-white">Privacy Policy</Link>
              <Link href="/terms" className="block hover:text-white">Terms of Service</Link>
              <Link href="/affiliate-disclosure" className="block hover:text-white">Affiliate Disclosure</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-8 pt-6 border-t border-[#1E3A6E] flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© 2025 AffiliateSwarm AI. All rights reserved.</p>
          <p className="text-xs text-gray-500 text-center">{DISCLOSURE}</p>
        </div>
      </footer>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#162040] border-t border-[#1E3A6E] grid grid-cols-5">
        {BOTTOM_NAV.map(item => {
          const Icon = item.icon;
          const active = location === item.href;
          return (
            <Link key={item.href} href={item.href}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${active ? 'text-[#F4B942]' : 'text-gray-500 hover:text-gray-300'}`}>
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
