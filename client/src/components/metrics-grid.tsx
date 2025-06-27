import { Thermometer, Droplets, Cloud, Lightbulb, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MetricsGridProps {
  metrics: {
    temperature: number;
    humidity: number;
    co2Level: number;
    lightIntensity: number;
    temperatureChange: number;
    humidityChange: number;
    co2Change: number;
    lightChange: number;
  };
}

export default function MetricsGrid({ metrics }: MetricsGridProps) {
  const metricCards = [
    {
      title: "Temperature",
      value: `${metrics.temperature}°F`,
      change: metrics.temperatureChange,
      icon: Thermometer,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600"
    },
    {
      title: "Humidity",
      value: `${metrics.humidity}%`,
      change: metrics.humidityChange,
      icon: Droplets,
      iconBg: "bg-cyan-100",
      iconColor: "text-cyan-600"
    },
    {
      title: "CO2 Level",
      value: `${metrics.co2Level} ppm`,
      change: metrics.co2Change,
      icon: Cloud,
      iconBg: "bg-green-100",
      iconColor: "text-green-600"
    },
    {
      title: "Light Intensity",
      value: `${metrics.lightIntensity} μmol`,
      change: metrics.lightChange,
      icon: Lightbulb,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600"
    }
  ];

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-3 h-3 mr-1" />;
    if (change < 0) return <TrendingDown className="w-3 h-3 mr-1" />;
    return <Minus className="w-3 h-3 mr-1" />;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return "text-green-600";
    if (change < 0) return "text-red-600";
    return "text-gray-500";
  };

  const getChangeText = (change: number) => {
    if (change === 0) return "No change";
    return `${Math.abs(change).toFixed(1)}% from yesterday`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {metricCards.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card key={metric.title} className="shadow-sm border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 ${metric.iconBg} rounded-md flex items-center justify-center`}>
                    <Icon className={`h-4 w-4 ${metric.iconColor}`} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{metric.title}</dt>
                    <dd className="text-lg font-semibold text-gray-900">{metric.value}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <div className={`flex items-center text-sm ${getChangeColor(metric.change)}`}>
                  {getChangeIcon(metric.change)}
                  <span>{getChangeText(metric.change)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
