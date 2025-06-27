import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface EnvironmentChartProps {
  data?: any; // Not used anymore, keeping for compatibility
}

export default function EnvironmentChart({ data }: EnvironmentChartProps) {
  const [timeRange, setTimeRange] = useState("7days");

  const { data: chartData = [], isLoading } = useQuery({
    queryKey: ["/api/environmental-chart"],
  });

  // Transform data for the chart
  const transformedData = chartData.map((reading: any) => ({
    time: new Date(reading.timestamp).toLocaleDateString(),
    temperature: reading.temperature,
    humidity: reading.humidity,
    co2: reading.co2Level
  }));

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-900">Environmental Trends</CardTitle>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="3months">Last 3 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="temperature" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Temperature (°F)"
              />
              <Line 
                type="monotone" 
                dataKey="humidity" 
                stroke="#06B6D4" 
                strokeWidth={2}
                name="Humidity (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
