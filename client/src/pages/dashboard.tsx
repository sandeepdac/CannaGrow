import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import MetricsGrid from "@/components/metrics-grid";
import EnvironmentChart from "@/components/charts/environment-chart";
import LightingChart from "@/components/charts/lighting-chart";
import RecentHarvests from "@/components/data-tables/recent-harvests";
import ActiveGrows from "@/components/data-tables/active-grows";
import SystemAlerts from "@/components/data-tables/system-alerts";
import AIInsightsPanel from "@/components/ai-insights-panel";

import { apiRequest } from "@/lib/queryClient";
import type { DashboardSummary, EnvironmentalMetrics } from "@/lib/types";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: summary, isLoading } = useQuery<DashboardSummary>({
    queryKey: ["/api/dashboard/summary"],
  });

  const clearAlertsMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/system-alerts/mark-all-read"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({ title: "All alerts marked as read" });
    },
  });

  // Calculate environmental metrics from the latest readings
  const calculateMetrics = (): EnvironmentalMetrics => {
    if (!summary?.environmentalData.length) {
      return {
        temperature: 0,
        humidity: 0,
        co2Level: 0,
        lightIntensity: 0,
        temperatureChange: 0,
        humidityChange: 0,
        co2Change: 0,
        lightChange: 0,
      };
    }

    const latestReadings = summary.environmentalData
      .filter(data => data.latest)
      .map(data => data.latest!);

    if (latestReadings.length === 0) {
      return {
        temperature: 0,
        humidity: 0,
        co2Level: 0,
        lightIntensity: 0,
        temperatureChange: 0,
        humidityChange: 0,
        co2Change: 0,
        lightChange: 0,
      };
    }

    // Average the readings from all active grows
    const avgTemp = latestReadings.reduce((sum, r) => sum + parseFloat(r.temperature), 0) / latestReadings.length;
    const avgHumidity = latestReadings.reduce((sum, r) => sum + parseFloat(r.humidity), 0) / latestReadings.length;
    const avgCO2 = latestReadings.reduce((sum, r) => sum + r.co2Level, 0) / latestReadings.length;
    const avgLight = latestReadings.reduce((sum, r) => sum + r.lightIntensity, 0) / latestReadings.length;

    return {
      temperature: Math.round(avgTemp * 10) / 10,
      humidity: Math.round(avgHumidity),
      co2Level: Math.round(avgCO2),
      lightIntensity: Math.round(avgLight),
      // Mock changes for now - in a real app, these would be calculated from historical data
      temperatureChange: 2.1,
      humidityChange: -1.3,
      co2Change: 5.2,
      lightChange: 0,
    };
  };

  const handleExportData = () => {
    toast({ title: "Data export started", description: "Your data will be downloaded shortly" });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cannabis-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const metrics = calculateMetrics();

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Cultivation Dashboard</h1>
            <p className="text-sm text-gray-600">Real-time overview of your grow operations</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={handleExportData}>
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <MetricsGrid metrics={metrics} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <EnvironmentChart />
          <LightingChart />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <RecentHarvests harvests={summary?.recentHarvests || []} />
          <ActiveGrows grows={summary?.activeGrows || []} />
          <SystemAlerts 
            alerts={summary?.systemAlerts || []} 
            onClearAll={() => clearAlertsMutation.mutate()}
          />
        </div>

        {/* AI Insights Panel - Full Width */}
        <div className="w-full">
          <AIInsightsPanel />
        </div>
      </div>
    </>
  );
}
