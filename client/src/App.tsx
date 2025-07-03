import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Environment from "@/pages/environment";
import Lighting from "@/pages/lighting";
import Harvest from "@/pages/harvest";
import Plants from "@/pages/plants";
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
import VirtualTwins from "@/pages/virtual-twins";
import Photosynthesis from "@/pages/photosynthesis";
import CureRoomManagement from "@/pages/cure-room-management";
import IoTIntegration from "@/pages/iot-integration";
import NotFound from "@/pages/not-found";
import Signup from "@/pages/signup";
import Sidebar from "@/components/sidebar";

function AuthenticatedApp() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/environment" component={Environment} />
          <Route path="/lighting" component={Lighting} />
          <Route path="/harvest" component={Harvest} />
          <Route path="/plants" component={Plants} />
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
          <Route path="/virtual-twins" component={VirtualTwins} />
          <Route path="/photosynthesis" component={Photosynthesis} />
          <Route path="/cure-room-management" component={CureRoomManagement} />
          <Route path="/iot-integration" component={IoTIntegration} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cannabis-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/login" component={() => <Login onLoginSuccess={() => window.location.reload()} />} />
        <Route path="/signup" component={Signup} />
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
