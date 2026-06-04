import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppProvider } from "@/context/AppContext";

// Dashboard layout + pages
import { Layout } from "@/components/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { Campaigns } from "@/pages/Campaigns";
import { CampaignNew } from "@/pages/CampaignNew";
import { Content } from "@/pages/Content";
import { Agents } from "@/pages/Agents";
import { Analytics } from "@/pages/Analytics";
import { Links } from "@/pages/Links";
import { Programs } from "@/pages/Programs";
import { Publishing } from "@/pages/Publishing";
import { Settings } from "@/pages/Settings";
import { ProductScout } from "@/pages/ProductScout";
import { CredentialVault } from "@/pages/CredentialVault";
import { SocialConnections } from "@/pages/SocialConnections";
import { ApprovalCenter } from "@/pages/ApprovalCenter";
import { AgentTraining } from "@/pages/AgentTraining";

// Public layout + pages
import { PublicLayout } from "@/components/PublicLayout";
import { HomePage } from "@/pages/public/HomePage";
import { BlogPage } from "@/pages/public/BlogPage";
import { BlogPostPage } from "@/pages/public/BlogPostPage";
import { NichePage } from "@/pages/public/NichePage";
import {
  AboutPage, ContactPage, PrivacyPolicyPage,
  TermsPage, AffiliateDisclosurePage,
} from "@/pages/public/StaticPages";

const queryClient = new QueryClient();

const PUBLIC_ROUTES = [
  { path: "/", component: HomePage },
  { path: "/pets", component: NichePage },
  { path: "/pets/dogs", component: NichePage },
  { path: "/pets/cats", component: NichePage },
  { path: "/pets/horses", component: NichePage },
  { path: "/nostalgic-products", component: NichePage },
  { path: "/nostalgic-products/90s-toys", component: NichePage },
  { path: "/nostalgic-products/retro-tech", component: NichePage },
  { path: "/nostalgic-products/vintage-collectibles", component: NichePage },
  { path: "/nostalgic-products/classic-games", component: NichePage },
  { path: "/blog", component: BlogPage },
  { path: "/blog/:slug", component: BlogPostPage },
  { path: "/about", component: AboutPage },
  { path: "/contact", component: ContactPage },
  { path: "/privacy-policy", component: PrivacyPolicyPage },
  { path: "/terms", component: TermsPage },
  { path: "/affiliate-disclosure", component: AffiliateDisclosurePage },
];

const DASHBOARD_ROUTES = [
  { path: "/dashboard", component: Dashboard },
  { path: "/campaigns/new", component: CampaignNew },
  { path: "/campaigns", component: Campaigns },
  { path: "/content", component: Content },
  { path: "/agents", component: Agents },
  { path: "/analytics", component: Analytics },
  { path: "/links", component: Links },
  { path: "/programs", component: Programs },
  { path: "/publishing", component: Publishing },
  { path: "/settings", component: Settings },
  { path: "/product-scout", component: ProductScout },
  { path: "/credentials", component: CredentialVault },
  { path: "/social", component: SocialConnections },
  { path: "/approvals", component: ApprovalCenter },
  { path: "/agent-training", component: AgentTraining },
];

function AppRouter() {
  return (
    <Switch>
      {/* Public routes */}
      {PUBLIC_ROUTES.map(({ path, component: Page }) => (
        <Route key={path} path={path}>
          <PublicLayout>
            <Page />
          </PublicLayout>
        </Route>
      ))}

      {/* Dashboard routes */}
      {DASHBOARD_ROUTES.map(({ path, component: Page }) => (
        <Route key={path} path={path}>
          <Layout>
            <Page />
          </Layout>
        </Route>
      ))}

      <Route>
        <PublicLayout>
          <NotFound />
        </PublicLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppRouter />
          </WouterRouter>
        </AppProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
