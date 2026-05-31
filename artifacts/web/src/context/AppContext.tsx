import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AffiliateProgram {
  id: string; name: string; network: string; affiliateId: string;
  campaignId: string; trackingId: string; commissionRate: string;
  cookieDuration: string; disclosure: string; programRules: string;
  active: boolean; createdAt: string;
}

export interface Campaign {
  id: string; name: string; programId: string; programName: string;
  productUrl: string; productTitle: string; productCategory: string;
  targetAudience: string; painPoint: string; platforms: string[];
  numPosts: number; goal: string; status: 'draft'|'active'|'completed'; createdAt: string;
}

export interface GeneratedContent {
  id: string; campaignId: string;
  platform: 'tiktok'|'instagram'|'youtube'|'pinterest'|'blog'|'substack'|'email'|'image_prompt';
  title: string; body: string; affiliateLink: string; disclosure: string;
  status: 'draft'|'approved'|'published'; createdAt: string;
}

export interface AffiliateLink {
  id: string; productUrl: string; productTitle: string; category: string;
  campaignId: string; trackingId: string; generatedUrl: string; createdAt: string;
}

export interface AgentTask {
  id: string; agentId: string; agentName: string; lastTask: string;
  output: string; status: 'idle'|'running'|'completed'|'error'; updatedAt: string;
}

export interface AnalyticsEntry {
  id: string; campaignId: string; campaignName: string; date: string;
  clicks: number; conversions: number; revenue: number; platform: string;
}

export interface PublishingItem {
  id: string; platform: string; content: string; affiliateLink: string;
  disclosure: string; scheduledDate: string; status: 'pending'|'scheduled'|'published'; campaignId: string;
}

export interface AppSettings {
  defaultDisclosure: string; defaultCampaignId: string; defaultAudience: string;
  brandTone: string; preferredPlatforms: string[]; requireApproval: boolean;
  openaiKeyPlaceholder: string; geminiKeyPlaceholder: string;
}

interface AppState {
  programs: AffiliateProgram[];
  campaigns: Campaign[];
  content: GeneratedContent[];
  links: AffiliateLink[];
  agents: AgentTask[];
  analytics: AnalyticsEntry[];
  publishingQueue: PublishingItem[];
  settings: AppSettings;
}

interface AppContextType extends AppState {
  addCampaign: (campaign: Campaign) => void;
  addContent: (items: GeneratedContent[]) => void;
  updateContent: (id: string, updates: Partial<GeneratedContent>) => void;
  deleteContent: (id: string) => void;
  addLink: (link: AffiliateLink) => void;
  deleteLink: (id: string) => void;
  updateAgentTask: (id: string, updates: Partial<AgentTask>) => void;
  addAnalytics: (entry: AnalyticsEntry) => void;
  addPublishingItem: (item: PublishingItem) => void;
  updatePublishingItem: (id: string, updates: Partial<PublishingItem>) => void;
  deletePublishingItem: (id: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  addProgram: (program: AffiliateProgram) => void;
  updateProgram: (id: string, updates: Partial<AffiliateProgram>) => void;
  deleteProgram: (id: string) => void;
  getDashboardStats: () => { totalCampaigns: number, totalLinks: number, totalPosts: number, estimatedClicks: number, estimatedConversions: number, estimatedRevenue: number };
}

const STORAGE_KEY = "affiliateswarm_web_v1";

const SEED_DATA: AppState = {
  programs: [
    {
      id: "prog_1", name: "eBay Partner Network", network: "eBay", affiliateId: "YOUR_AFFILIATE_ID",
      campaignId: "5338940345", trackingId: "dog_supplies_v1", commissionRate: "1-4%",
      cookieDuration: "24 hours", disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
      programRules: "", active: true, createdAt: new Date().toISOString()
    }
  ],
  campaigns: [
    {
      id: "camp_1", name: "eBay Dog Supplies Starter Campaign", programId: "prog_1",
      programName: "eBay Partner Network", productUrl: "https://www.ebay.com/sch/i.html?_nkw=dog+supplies",
      productTitle: "Top-Rated Dog Supplies on eBay", productCategory: "Dog supplies",
      targetAudience: "Dog owners looking for affordable, useful, durable pet products",
      painPoint: "Finding good quality dog products without breaking the bank",
      platforms: ["tiktok", "instagram", "blog"], numPosts: 10, goal: "clicks",
      status: "active", createdAt: new Date().toISOString()
    }
  ],
  content: [
    {
      id: "cont_1", campaignId: "camp_1", platform: "tiktok", title: "Top 5 Dog Toys Under $15",
      body: "You won't believe these dog toys I found on eBay! 🐶 #dogtoys #ebayfinds",
      affiliateLink: "https://ebay.us/dogtoys1", disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
      status: "approved", createdAt: new Date().toISOString()
    },
    {
      id: "cont_2", campaignId: "camp_1", platform: "instagram", title: "Dog Supplies Haul",
      body: "Just got my dog's supplies from eBay! Quality and affordability in one place. 🐾 Link in bio!",
      affiliateLink: "https://ebay.us/dogsupplies2", disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
      status: "approved", createdAt: new Date().toISOString()
    },
    {
      id: "cont_3", campaignId: "camp_1", platform: "tiktok", title: "Affordable Dog Beds",
      body: "Is your dog sleeping on the floor? Check out these amazing beds! 🛏️🐶 #dogbed #ebay",
      affiliateLink: "https://ebay.us/dogbed1", disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
      status: "draft", createdAt: new Date().toISOString()
    }
  ],
  links: [],
  agents: [
    { id: "agent_1", agentId: "a1", agentName: "Product Research", lastTask: "Found 15 high-converting dog supply products", output: "", status: "completed", updatedAt: new Date().toISOString() },
    { id: "agent_2", agentId: "a2", agentName: "SEO Keyword", lastTask: "Extracted top keywords: 'affordable dog toys', 'durable dog beds'", output: "", status: "completed", updatedAt: new Date().toISOString() },
    { id: "agent_3", agentId: "a3", agentName: "Content Creation", lastTask: "Generated 10 posts for TikTok and Instagram", output: "", status: "completed", updatedAt: new Date().toISOString() },
    { id: "agent_4", agentId: "a4", agentName: "Visual Prompt", lastTask: "Waiting for content approval", output: "", status: "idle", updatedAt: new Date().toISOString() },
    { id: "agent_5", agentId: "a5", agentName: "Compliance", lastTask: "Checked 10 posts for eBay Partner disclosures", output: "", status: "completed", updatedAt: new Date().toISOString() },
    { id: "agent_6", agentId: "a6", agentName: "Analytics", lastTask: "Ingested latest click data from EPN API", output: "", status: "completed", updatedAt: new Date().toISOString() },
    { id: "agent_7", agentId: "a7", agentName: "Optimization", lastTask: "Idle", output: "", status: "idle", updatedAt: new Date().toISOString() },
    { id: "agent_8", agentId: "a8", agentName: "Outreach", lastTask: "Idle", output: "", status: "idle", updatedAt: new Date().toISOString() }
  ],
  analytics: [
    { id: "an_1", campaignId: "camp_1", campaignName: "eBay Dog Supplies", date: "2023-10-01", clicks: 33, conversions: 0, revenue: 0, platform: "tiktok" },
    { id: "an_2", campaignId: "camp_1", campaignName: "eBay Dog Supplies", date: "2023-10-02", clicks: 45, conversions: 1, revenue: 1.2, platform: "instagram" },
    { id: "an_3", campaignId: "camp_1", campaignName: "eBay Dog Supplies", date: "2023-10-03", clicks: 91, conversions: 2, revenue: 5.1, platform: "blog" },
  ],
  publishingQueue: [],
  settings: {
    defaultDisclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    defaultCampaignId: "5338940345",
    defaultAudience: "Dog owners, pet lovers, budget-conscious shoppers",
    brandTone: "Friendly, honest, practical",
    preferredPlatforms: ["tiktok", "instagram", "blog"],
    requireApproval: true,
    openaiKeyPlaceholder: "",
    geminiKeyPlaceholder: ""
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return SEED_DATA;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addCampaign = (campaign: Campaign) => setState(s => ({ ...s, campaigns: [...s.campaigns, campaign] }));
  const addContent = (items: GeneratedContent[]) => setState(s => ({ ...s, content: [...s.content, ...items] }));
  const updateContent = (id: string, updates: Partial<GeneratedContent>) => setState(s => ({ ...s, content: s.content.map(c => c.id === id ? { ...c, ...updates } : c) }));
  const deleteContent = (id: string) => setState(s => ({ ...s, content: s.content.filter(c => c.id !== id) }));
  const addLink = (link: AffiliateLink) => setState(s => ({ ...s, links: [...s.links, link] }));
  const deleteLink = (id: string) => setState(s => ({ ...s, links: s.links.filter(l => l.id !== id) }));
  const updateAgentTask = (id: string, updates: Partial<AgentTask>) => setState(s => ({ ...s, agents: s.agents.map(a => a.id === id ? { ...a, ...updates } : a) }));
  const addAnalytics = (entry: AnalyticsEntry) => setState(s => ({ ...s, analytics: [...s.analytics, entry] }));
  const addPublishingItem = (item: PublishingItem) => setState(s => ({ ...s, publishingQueue: [...s.publishingQueue, item] }));
  const updatePublishingItem = (id: string, updates: Partial<PublishingItem>) => setState(s => ({ ...s, publishingQueue: s.publishingQueue.map(p => p.id === id ? { ...p, ...updates } : p) }));
  const deletePublishingItem = (id: string) => setState(s => ({ ...s, publishingQueue: s.publishingQueue.filter(p => p.id !== id) }));
  const updateSettings = (updates: Partial<AppSettings>) => setState(s => ({ ...s, settings: { ...s.settings, ...updates } }));
  const addProgram = (program: AffiliateProgram) => setState(s => ({ ...s, programs: [...s.programs, program] }));
  const updateProgram = (id: string, updates: Partial<AffiliateProgram>) => setState(s => ({ ...s, programs: s.programs.map(p => p.id === id ? { ...p, ...updates } : p) }));
  const deleteProgram = (id: string) => setState(s => ({ ...s, programs: s.programs.filter(p => p.id !== id) }));

  const getDashboardStats = () => {
    return {
      totalCampaigns: state.campaigns.length,
      totalLinks: state.links.length,
      totalPosts: state.content.length,
      estimatedClicks: state.analytics.reduce((acc, curr) => acc + curr.clicks, 0),
      estimatedConversions: state.analytics.reduce((acc, curr) => acc + curr.conversions, 0),
      estimatedRevenue: state.analytics.reduce((acc, curr) => acc + curr.revenue, 0)
    };
  };

  const value: AppContextType = {
    ...state,
    addCampaign, addContent, updateContent, deleteContent, addLink, deleteLink,
    updateAgentTask, addAnalytics, addPublishingItem, updatePublishingItem,
    deletePublishingItem, updateSettings, addProgram, updateProgram, deleteProgram,
    getDashboardStats
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) throw new Error("useApp must be used within an AppProvider");
  return context;
}