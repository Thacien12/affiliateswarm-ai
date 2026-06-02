import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppProvider } from "@/context/AppContext";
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

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/campaigns/new" component={CampaignNew} />
      <Route path="/campaigns" component={Campaigns} />
      <Route path="/content" component={Content} />
      <Route path="/agents" component={Agents} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/links" component={Links} />
      <Route path="/programs" component={Programs} />
      <Route path="/publishing" component={Publishing} />
      <Route path="/settings" component={Settings} />
      <Route path="/product-scout" component={ProductScout} />
      <Route path="/credentials" component={CredentialVault} />
      <Route path="/social" component={SocialConnections} />
      <Route path="/approvals" component={ApprovalCenter} />
      <Route path="/agent-training" component={AgentTraining} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Layout>
              <Router />
            </Layout>
          </WouterRouter>
        </AppProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
