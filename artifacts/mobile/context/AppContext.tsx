import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface AffiliateProgram {
  id: string;
  name: string;
  network: string;
  affiliateId: string;
  campaignId: string;
  trackingId: string;
  commissionRate: string;
  cookieDuration: string;
  disclosure: string;
  programRules: string;
  active: boolean;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  programId: string;
  programName: string;
  productUrl: string;
  productTitle: string;
  productCategory: string;
  targetAudience: string;
  painPoint: string;
  platforms: string[];
  numPosts: number;
  goal: string;
  status: "draft" | "active" | "completed";
  createdAt: string;
}

export interface GeneratedContent {
  id: string;
  campaignId: string;
  platform:
    | "tiktok"
    | "instagram"
    | "youtube"
    | "pinterest"
    | "blog"
    | "substack"
    | "email"
    | "image_prompt";
  title: string;
  body: string;
  affiliateLink: string;
  disclosure: string;
  status: "draft" | "approved" | "published";
  createdAt: string;
}

export interface AffiliateLink {
  id: string;
  productUrl: string;
  productTitle: string;
  category: string;
  campaignId: string;
  trackingId: string;
  generatedUrl: string;
  createdAt: string;
}

export interface AgentTask {
  id: string;
  agentId: string;
  agentName: string;
  lastTask: string;
  output: string;
  status: "idle" | "running" | "completed" | "error";
  updatedAt: string;
}

export interface AnalyticsEntry {
  id: string;
  campaignId: string;
  campaignName: string;
  date: string;
  clicks: number;
  conversions: number;
  revenue: number;
  platform: string;
}

export interface PublishingItem {
  id: string;
  platform: string;
  content: string;
  affiliateLink: string;
  disclosure: string;
  scheduledDate: string;
  status: "pending" | "scheduled" | "published";
  campaignId: string;
}

export interface AppSettings {
  defaultDisclosure: string;
  defaultCampaignId: string;
  defaultAudience: string;
  brandTone: string;
  preferredPlatforms: string[];
  requireApproval: boolean;
  openaiKeyPlaceholder: string;
  geminiKeyPlaceholder: string;
}

interface AppContextType {
  programs: AffiliateProgram[];
  campaigns: Campaign[];
  content: GeneratedContent[];
  links: AffiliateLink[];
  agentTasks: AgentTask[];
  analytics: AnalyticsEntry[];
  publishingQueue: PublishingItem[];
  settings: AppSettings;
  loading: boolean;
  addProgram: (p: Omit<AffiliateProgram, "id" | "createdAt">) => Promise<void>;
  updateProgram: (id: string, p: Partial<AffiliateProgram>) => Promise<void>;
  deleteProgram: (id: string) => Promise<void>;
  addCampaign: (c: Omit<Campaign, "id" | "createdAt">) => Promise<Campaign>;
  addContent: (items: Omit<GeneratedContent, "id" | "createdAt">[]) => Promise<void>;
  updateContent: (id: string, patch: Partial<GeneratedContent>) => Promise<void>;
  deleteContent: (id: string) => Promise<void>;
  addLink: (l: Omit<AffiliateLink, "id" | "createdAt">) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;
  updateAgentTask: (agentId: string, patch: Partial<AgentTask>) => Promise<void>;
  addAnalytics: (a: Omit<AnalyticsEntry, "id">) => Promise<void>;
  addPublishingItem: (item: Omit<PublishingItem, "id">) => Promise<void>;
  updatePublishingItem: (id: string, patch: Partial<PublishingItem>) => Promise<void>;
  deletePublishingItem: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  getContentByCampaign: (campaignId: string) => GeneratedContent[];
  getDashboardStats: () => {
    totalCampaigns: number;
    totalLinks: number;
    totalPosts: number;
    estimatedClicks: number;
    estimatedConversions: number;
    estimatedRevenue: number;
  };
}

const STORAGE_KEY = "affiliateswarm_data_v2";

const DEFAULT_PROGRAMS: AffiliateProgram[] = [
  {
    id: "prog_1",
    name: "eBay Partner Network",
    network: "eBay",
    affiliateId: "YOUR_AFFILIATE_ID",
    campaignId: "5338940345",
    trackingId: "dog_supplies_v1",
    commissionRate: "1-4%",
    cookieDuration: "24 hours",
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    programRules: "No incentivized traffic. Disclose affiliate relationship clearly.",
    active: true,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_CAMPAIGNS: Campaign[] = [
  {
    id: "camp_1",
    name: "eBay Dog Supplies Starter Campaign",
    programId: "prog_1",
    programName: "eBay Partner Network",
    productUrl: "https://www.ebay.com/sch/i.html?_nkw=dog+supplies",
    productTitle: "Top-Rated Dog Supplies on eBay",
    productCategory: "Dog supplies",
    targetAudience: "Dog owners looking for affordable, useful, durable pet products",
    painPoint:
      "Choosing the right dog products is confusing because there are too many options online",
    platforms: ["tiktok", "instagram", "blog"],
    numPosts: 10,
    goal: "clicks",
    status: "active",
    createdAt: new Date().toISOString(),
  },
];

const DEMO_LINK =
  "https://www.ebay.com/sch/i.html?_nkw=dog+supplies&campid=5338940345&customid=dog_supplies_v1";

const DEFAULT_CONTENT: GeneratedContent[] = [
  {
    id: "cont_1",
    campaignId: "camp_1",
    platform: "tiktok",
    title: "Stop buying random dog products",
    body: "Stop buying random dog products before you check this. 🐕 I found an eBay search that has everything your dog actually needs — ranked by thousands of reviews. Link in bio!\n\n#dogsupplies #petproducts #dogtok #affordablepets",
    affiliateLink: DEMO_LINK,
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    status: "approved",
    createdAt: new Date().toISOString(),
  },
  {
    id: "cont_2",
    campaignId: "camp_1",
    platform: "tiktok",
    title: "Your dog needs the RIGHT stuff",
    body: "Your dog does not need more stuff. It needs the right stuff. Here's exactly what mine uses every single day — all found on eBay for way less than the pet store. #dogsupplies #pettok #dogowner",
    affiliateLink: DEMO_LINK,
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    status: "draft",
    createdAt: new Date().toISOString(),
  },
  {
    id: "cont_3",
    campaignId: "camp_1",
    platform: "instagram",
    title: "3 dog products that solve real problems",
    body: "Here are 3 dog products that actually solve everyday pet problems 🐾\n\n1. An elevated feeder (no more neck strain)\n2. A slow-feed bowl (stops gulping)\n3. An orthopedic mat (joint support from day one)\n\nAll under $30 on eBay. Link in bio — and yes, I earn a small commission if you buy, but these are genuinely worth it.\n\n#dogcare #petproducts #dogsofinstagram #affordablepets #dogsupplies",
    affiliateLink: DEMO_LINK,
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    status: "approved",
    createdAt: new Date().toISOString(),
  },
  {
    id: "cont_4",
    campaignId: "camp_1",
    platform: "blog",
    title: "The Overwhelmed Dog Owner's Guide to Buying the Right Pet Products",
    body: `# The Overwhelmed Dog Owner's Guide to Buying the Right Pet Products

Every new dog owner faces the same problem: the pet product market is enormous, confusing, and full of marketing fluff. Here's a practical breakdown of the 5 categories that actually matter.

## 1. Feeding & Hydration
Elevated feeders reduce neck strain. Slow-feed bowls prevent bloating. A stainless steel water fountain encourages hydration. These three items alone can make a measurable difference in your dog's daily comfort.

## 2. Sleep & Rest
An orthopedic memory foam mat isn't a luxury — it's joint protection, especially for large breeds and seniors. Look for washable covers and foam density ratings above 3 lb/ft³.

## 3. Exercise & Enrichment
Sniff mats, puzzle feeders, and tug toys reduce anxious behavior and boredom chewing. Mental enrichment is as important as physical exercise.

## 4. Grooming
A slicker brush, nail grinder, and ear cleaning kit handle 90% of at-home grooming needs. Monthly professional grooming costs $50-120; these tools pay for themselves in one month.

## 5. Safety
A reflective collar, ID tag engraving, and a long-line lead for recall training are non-negotiable basics.

*As an eBay Partner, I may earn from qualifying purchases made through the links on this page.*`,
    affiliateLink: DEMO_LINK,
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    status: "draft",
    createdAt: new Date().toISOString(),
  },
  {
    id: "cont_5",
    campaignId: "camp_1",
    platform: "image_prompt",
    title: "Dog supplies flat lay",
    body: "A clean overhead flat-lay photograph of 6 essential dog products arranged neatly on a white surface: elevated feeder, slow-feed bowl, puzzle toy, orthopedic mat, slicker brush, and reflective collar. Warm natural lighting, lifestyle photography style, high resolution, minimalist aesthetic. No text overlay.",
    affiliateLink: DEMO_LINK,
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    status: "draft",
    createdAt: new Date().toISOString(),
  },
  {
    id: "cont_6",
    campaignId: "camp_1",
    platform: "email",
    title: "5 dog products worth every penny (found on eBay)",
    body: `Subject: 5 dog products worth every penny (found on eBay)

Hi [First Name],

If you've ever spent 45 minutes scrolling pet product reviews only to give up and buy nothing — this email is for you.

I've been testing eBay's dog supplies category and here are my 5 honest picks:

1. **Elevated feeder** — reduces neck/back strain, especially for medium/large breeds
2. **Slow-feed bowl** — cuts eating speed by ~80%, reduces bloat risk
3. **Snuffle mat** — 20 minutes of sniffing = 2 hours of physical exercise for mental tiredness
4. **Orthopedic mat** — not just for seniors; good joint support from puppyhood
5. **Reflective LED collar** — night visibility, peace of mind on evening walks

All 5 are linked below. I earn a small commission if you purchase, but I'd genuinely recommend all of these.

→ [Browse the full list on eBay]

Until next time,
[Your Name]

---
*As an eBay Partner, I may earn from qualifying purchases.*`,
    affiliateLink: DEMO_LINK,
    disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
    status: "draft",
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_AGENTS: AgentTask[] = [
  {
    id: "agent_1",
    agentId: "product_research",
    agentName: "Product Research Agent",
    lastTask: "Analyzed eBay dog supplies category — identified 12 trending products",
    output: "",
    status: "completed",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_2",
    agentId: "seo_keyword",
    agentName: "SEO Keyword Agent",
    lastTask: "Generated 45 buyer-intent keywords for dog supplies campaign",
    output: "",
    status: "completed",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_3",
    agentId: "content_creation",
    agentName: "Content Creation Agent",
    lastTask: "Created 6 content pieces across TikTok, Instagram, Blog, Email",
    output: "",
    status: "completed",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_4",
    agentId: "visual_prompt",
    agentName: "Visual Prompt Agent",
    lastTask: "Generated 5 image prompts for dog supplies campaign",
    output: "",
    status: "idle",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_5",
    agentId: "compliance",
    agentName: "Compliance Agent",
    lastTask: "Checked 6 content pieces — all passed FTC disclosure requirements",
    output: "",
    status: "completed",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_6",
    agentId: "analytics",
    agentName: "Analytics Agent",
    lastTask: "Tracking campaign_1 — 247 clicks, 3 conversions this week",
    output: "",
    status: "completed",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_7",
    agentId: "optimization",
    agentName: "Optimization Agent",
    lastTask: "Idle — run after 7 days of campaign data",
    output: "",
    status: "idle",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "agent_8",
    agentId: "outreach",
    agentName: "Outreach Agent",
    lastTask: "Idle — configure target contacts to begin outreach",
    output: "",
    status: "idle",
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_ANALYTICS: AnalyticsEntry[] = [
  {
    id: "an_1",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date(Date.now() - 6 * 86400000).toISOString().split("T")[0],
    clicks: 38,
    conversions: 0,
    revenue: 0,
    platform: "tiktok",
  },
  {
    id: "an_2",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date(Date.now() - 5 * 86400000).toISOString().split("T")[0],
    clicks: 62,
    conversions: 1,
    revenue: 2.4,
    platform: "instagram",
  },
  {
    id: "an_3",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date(Date.now() - 4 * 86400000).toISOString().split("T")[0],
    clicks: 44,
    conversions: 0,
    revenue: 0,
    platform: "tiktok",
  },
  {
    id: "an_4",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0],
    clicks: 91,
    conversions: 2,
    revenue: 5.1,
    platform: "blog",
  },
  {
    id: "an_5",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0],
    clicks: 55,
    conversions: 1,
    revenue: 1.8,
    platform: "instagram",
  },
  {
    id: "an_6",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date(Date.now() - 1 * 86400000).toISOString().split("T")[0],
    clicks: 78,
    conversions: 2,
    revenue: 4.2,
    platform: "tiktok",
  },
  {
    id: "an_7",
    campaignId: "camp_1",
    campaignName: "eBay Dog Supplies",
    date: new Date().toISOString().split("T")[0],
    clicks: 33,
    conversions: 1,
    revenue: 2.1,
    platform: "blog",
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  defaultDisclosure: "As an eBay Partner, I may earn from qualifying purchases.",
  defaultCampaignId: "5338940345",
  defaultAudience: "Dog owners, pet lovers, budget-conscious shoppers",
  brandTone: "Friendly, honest, practical",
  preferredPlatforms: ["tiktok", "instagram", "blog"],
  requireApproval: true,
  openaiKeyPlaceholder: "",
  geminiKeyPlaceholder: "",
};

const AppContext = createContext<AppContextType | null>(null);

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [programs, setPrograms] = useState<AffiliateProgram[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [content, setContent] = useState<GeneratedContent[]>([]);
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [agentTasks, setAgentTasks] = useState<AgentTask[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEntry[]>([]);
  const [publishingQueue, setPublishingQueue] = useState<PublishingItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setPrograms(data.programs ?? DEFAULT_PROGRAMS);
          setCampaigns(data.campaigns ?? DEFAULT_CAMPAIGNS);
          setContent(data.content ?? DEFAULT_CONTENT);
          setLinks(data.links ?? []);
          setAgentTasks(data.agentTasks ?? DEFAULT_AGENTS);
          setAnalytics(data.analytics ?? DEFAULT_ANALYTICS);
          setPublishingQueue(data.publishingQueue ?? []);
          setSettings({ ...DEFAULT_SETTINGS, ...(data.settings ?? {}) });
        } else {
          setPrograms(DEFAULT_PROGRAMS);
          setCampaigns(DEFAULT_CAMPAIGNS);
          setContent(DEFAULT_CONTENT);
          setLinks([]);
          setAgentTasks(DEFAULT_AGENTS);
          setAnalytics(DEFAULT_ANALYTICS);
          setPublishingQueue([]);
          setSettings(DEFAULT_SETTINGS);
        }
      } catch {
        setPrograms(DEFAULT_PROGRAMS);
        setCampaigns(DEFAULT_CAMPAIGNS);
        setContent(DEFAULT_CONTENT);
        setAgentTasks(DEFAULT_AGENTS);
        setAnalytics(DEFAULT_ANALYTICS);
        setSettings(DEFAULT_SETTINGS);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(
    async (patch: {
      programs?: AffiliateProgram[];
      campaigns?: Campaign[];
      content?: GeneratedContent[];
      links?: AffiliateLink[];
      agentTasks?: AgentTask[];
      analytics?: AnalyticsEntry[];
      publishingQueue?: PublishingItem[];
      settings?: AppSettings;
    }) => {
      const data = {
        programs: patch.programs ?? programs,
        campaigns: patch.campaigns ?? campaigns,
        content: patch.content ?? content,
        links: patch.links ?? links,
        agentTasks: patch.agentTasks ?? agentTasks,
        analytics: patch.analytics ?? analytics,
        publishingQueue: patch.publishingQueue ?? publishingQueue,
        settings: patch.settings ?? settings,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },
    [programs, campaigns, content, links, agentTasks, analytics, publishingQueue, settings]
  );

  const addProgram = useCallback(
    async (p: Omit<AffiliateProgram, "id" | "createdAt">) => {
      const next = [...programs, { ...p, id: uid(), createdAt: new Date().toISOString() }];
      setPrograms(next);
      await persist({ programs: next });
    },
    [programs, persist]
  );

  const updateProgram = useCallback(
    async (id: string, patch: Partial<AffiliateProgram>) => {
      const next = programs.map((p) => (p.id === id ? { ...p, ...patch } : p));
      setPrograms(next);
      await persist({ programs: next });
    },
    [programs, persist]
  );

  const deleteProgram = useCallback(
    async (id: string) => {
      const next = programs.filter((p) => p.id !== id);
      setPrograms(next);
      await persist({ programs: next });
    },
    [programs, persist]
  );

  const addCampaign = useCallback(
    async (c: Omit<Campaign, "id" | "createdAt">) => {
      const newCampaign: Campaign = { ...c, id: uid(), createdAt: new Date().toISOString() };
      const next = [...campaigns, newCampaign];
      setCampaigns(next);
      await persist({ campaigns: next });
      return newCampaign;
    },
    [campaigns, persist]
  );

  const addContent = useCallback(
    async (items: Omit<GeneratedContent, "id" | "createdAt">[]) => {
      const newItems = items.map((i) => ({
        ...i,
        id: uid(),
        createdAt: new Date().toISOString(),
      }));
      const next = [...content, ...newItems];
      setContent(next);
      await persist({ content: next });
    },
    [content, persist]
  );

  const updateContent = useCallback(
    async (id: string, patch: Partial<GeneratedContent>) => {
      const next = content.map((c) => (c.id === id ? { ...c, ...patch } : c));
      setContent(next);
      await persist({ content: next });
    },
    [content, persist]
  );

  const deleteContent = useCallback(
    async (id: string) => {
      const next = content.filter((c) => c.id !== id);
      setContent(next);
      await persist({ content: next });
    },
    [content, persist]
  );

  const addLink = useCallback(
    async (l: Omit<AffiliateLink, "id" | "createdAt">) => {
      const next = [...links, { ...l, id: uid(), createdAt: new Date().toISOString() }];
      setLinks(next);
      await persist({ links: next });
    },
    [links, persist]
  );

  const deleteLink = useCallback(
    async (id: string) => {
      const next = links.filter((l) => l.id !== id);
      setLinks(next);
      await persist({ links: next });
    },
    [links, persist]
  );

  const updateAgentTask = useCallback(
    async (agentId: string, patch: Partial<AgentTask>) => {
      const next = agentTasks.map((a) =>
        a.agentId === agentId ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a
      );
      setAgentTasks(next);
      await persist({ agentTasks: next });
    },
    [agentTasks, persist]
  );

  const addAnalytics = useCallback(
    async (a: Omit<AnalyticsEntry, "id">) => {
      const next = [...analytics, { ...a, id: uid() }];
      setAnalytics(next);
      await persist({ analytics: next });
    },
    [analytics, persist]
  );

  const addPublishingItem = useCallback(
    async (item: Omit<PublishingItem, "id">) => {
      const next = [...publishingQueue, { ...item, id: uid() }];
      setPublishingQueue(next);
      await persist({ publishingQueue: next });
    },
    [publishingQueue, persist]
  );

  const updatePublishingItem = useCallback(
    async (id: string, patch: Partial<PublishingItem>) => {
      const next = publishingQueue.map((p) => (p.id === id ? { ...p, ...patch } : p));
      setPublishingQueue(next);
      await persist({ publishingQueue: next });
    },
    [publishingQueue, persist]
  );

  const deletePublishingItem = useCallback(
    async (id: string) => {
      const next = publishingQueue.filter((p) => p.id !== id);
      setPublishingQueue(next);
      await persist({ publishingQueue: next });
    },
    [publishingQueue, persist]
  );

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await persist({ settings: next });
    },
    [settings, persist]
  );

  const getContentByCampaign = useCallback(
    (campaignId: string) => content.filter((c) => c.campaignId === campaignId),
    [content]
  );

  const getDashboardStats = useCallback(() => {
    const totalClicks = analytics.reduce((sum, a) => sum + a.clicks, 0);
    const totalConversions = analytics.reduce((sum, a) => sum + a.conversions, 0);
    const totalRevenue = analytics.reduce((sum, a) => sum + a.revenue, 0);
    return {
      totalCampaigns: campaigns.length,
      totalLinks: links.length,
      totalPosts: content.length,
      estimatedClicks: totalClicks,
      estimatedConversions: totalConversions,
      estimatedRevenue: parseFloat(totalRevenue.toFixed(2)),
    };
  }, [campaigns, links, content, analytics]);

  return (
    <AppContext.Provider
      value={{
        programs,
        campaigns,
        content,
        links,
        agentTasks,
        analytics,
        publishingQueue,
        settings,
        loading,
        addProgram,
        updateProgram,
        deleteProgram,
        addCampaign,
        addContent,
        updateContent,
        deleteContent,
        addLink,
        deleteLink,
        updateAgentTask,
        addAnalytics,
        addPublishingItem,
        updatePublishingItem,
        deletePublishingItem,
        updateSettings,
        getContentByCampaign,
        getDashboardStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
