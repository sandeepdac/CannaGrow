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
import AccountSettings from "@/pages/account-settings";
import AIAssistant from "@/pages/ai-assistant";
import KPIs from "@/pages/kpis";
import Compliance from "@/pages/compliance";
import StrainForecasting from "@/pages/strain-forecasting";
import AnomalyDetection from "@/pages/anomaly-detection";
import CostYieldOptimizer from "@/pages/cost-yield-optimizer";
import ComplianceAlerts from "@/pages/compliance-alerts";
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
          <Route path="/account" component={AccountSettings} />
          <Route path="/ai-assistant" component={AIAssistant} />
          <Route path="/ai/strain-forecasting" component={StrainForecasting} />
          <Route path="/ai/anomaly-detection" component={AnomalyDetection} />
          <Route path="/ai/cost-yield-optimizer" component={CostYieldOptimizer} />
          <Route path="/ai/compliance-alerts" component={ComplianceAlerts} />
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
