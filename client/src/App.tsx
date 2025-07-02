import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import Environment from "@/pages/environment";
import Lighting from "@/pages/lighting";
import HarvestLogs from "@/pages/harvest-logs";
import PlantHealth from "@/pages/plant-health";
import Reports from "@/pages/reports";
import Settings from "@/pages/settings";
import AIAssistant from "@/pages/ai-assistant";
import KPIs from "@/pages/kpis";
import Compliance from "@/pages/compliance";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/sidebar";

function Router() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/environment" component={Environment} />
          <Route path="/lighting" component={Lighting} />
          <Route path="/harvest-logs" component={HarvestLogs} />
          <Route path="/plant-health" component={PlantHealth} />
          <Route path="/reports" component={Reports} />
          <Route path="/kpis" component={KPIs} />
          <Route path="/compliance" component={Compliance} />
          <Route path="/settings" component={Settings} />
          <Route path="/ai-assistant" component={AIAssistant} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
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
