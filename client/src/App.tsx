import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LayoutShell } from "@/components/layout-shell";
import NotFound from "@/pages/not-found";

// Pages
import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import Marketplace from "@/pages/marketplace";
import ProjectDetails from "@/pages/project-details";
import SubmitProject from "@/pages/submit";
import WalletPage from "@/pages/wallet";
import AdminApprovals from "@/pages/admin-approvals";

function Router() {
  return (
    <LayoutShell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/marketplace" component={Marketplace} />
        <Route path="/projects/:id" component={ProjectDetails} />
        <Route path="/submit" component={SubmitProject} />
        <Route path="/wallet" component={WalletPage} />
        <Route path="/admin/approvals" component={AdminApprovals} />
        <Route component={NotFound} />
      </Switch>
    </LayoutShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
