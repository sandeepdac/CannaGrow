export interface DashboardSummary {
  activeGrows: Array<{
    id: number;
    name: string;
    strain: string;
    stage: string;
    plantCount: number;
    expectedHarvestDate: string | null;
    room: string;
  }>;
  recentHarvests: Array<{
    id: number;
    strain: string;
    harvestDate: string;
    dryWeight: string;
    quality: string;
  }>;
  systemAlerts: Array<{
    id: number;
    type: string;
    message: string;
    createdAt: string;
  }>;
  environmentalData: Array<{
    grow: {
      id: number;
      name: string;
      room: string;
    };
    latest: {
      temperature: string;
      humidity: string;
      co2Level: number;
      lightIntensity: number;
    } | null;
  }>;
}

export interface EnvironmentalMetrics {
  temperature: number;
  humidity: number;
  co2Level: number;
  lightIntensity: number;
  temperatureChange: number;
  humidityChange: number;
  co2Change: number;
  lightChange: number;
}
