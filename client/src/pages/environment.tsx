import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Thermometer, Droplets, Cloud, Lightbulb, AlertTriangle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Environment() {
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [timeRange, setTimeRange] = useState("7days");

  const { data: chartData = [], isLoading: chartLoading } = useQuery<any[]>({
    queryKey: ["/api/environmental-chart"],
  });

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["/api/dashboard/summary"],
  });

  // Group data by room for room-specific analysis
  const roomData = chartData.reduce((acc: any, reading: any) => {
    if (!acc[reading.room]) {
      acc[reading.room] = [];
    }
    acc[reading.room].push(reading);
    return acc;
  }, {});

  const rooms = Object.keys(roomData);

  // Filter data based on selected room
  const filteredData = selectedRoom === "all" ? chartData : roomData[selectedRoom] || [];

  // Calculate current environmental status
  const getEnvironmentalStatus = () => {
    if (!summary?.environmentalData?.length) return [];
    
    return summary.environmentalData.map((data: any) => {
      const latest = data.latest;
      if (!latest) return null;

      const temp = parseFloat(latest.temperature);
      const humidity = parseFloat(latest.humidity);
      const co2 = latest.co2Level;
      const light = latest.lightIntensity;

      return {
        room: data.grow.room,
        growName: data.grow.name,
        temperature: {
          value: temp,
          status: temp >= 70 && temp <= 80 ? "optimal" : temp < 65 || temp > 85 ? "critical" : "warning"
        },
        humidity: {
          value: humidity,
          status: humidity >= 50 && humidity <= 70 ? "optimal" : humidity < 40 || humidity > 80 ? "critical" : "warning"
        },
        co2: {
          value: co2,
          status: co2 >= 1000 && co2 <= 1500 ? "optimal" : co2 < 800 || co2 > 1800 ? "critical" : "warning"
        },
        light: {
          value: light,
          status: light >= 400 ? "optimal" : light < 200 ? "critical" : "warning"
        }
      };
    }).filter(Boolean);
  };

  const environmentalStatus = getEnvironmentalStatus();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "optimal": return "text-green-600 bg-green-100";
      case "warning": return "text-yellow-600 bg-yellow-100";
      case "critical": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "optimal": return <CheckCircle className="w-4 h-4" />;
      case "warning": 
      case "critical": return <AlertTriangle className="w-4 h-4" />;
      default: return null;
    }
  };

  if (chartLoading || summaryLoading) {
    return (
      <>
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Environment Monitor</h1>
            <p className="text-sm text-gray-600">Real-time environmental monitoring and analytics</p>
          </div>
        </header>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cannabis-500"></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Environment Monitor</h1>
            <p className="text-sm text-gray-600">Real-time environmental monitoring and analytics</p>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={selectedRoom} onValueChange={setSelectedRoom}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Rooms</SelectItem>
                {rooms.map((room) => (
                  <SelectItem key={room} value={room}>{room}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24hours">24 Hours</SelectItem>
                <SelectItem value="7days">7 Days</SelectItem>
                <SelectItem value="30days">30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Current Status Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {environmentalStatus.map((status, index) => (
            <Card key={index} className="shadow-sm border border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">{status.room}</CardTitle>
                <p className="text-xs text-gray-500">{status.growName}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Thermometer className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-gray-700">{status.temperature.value}°F</span>
                    </div>
                    <Badge className={`text-xs ${getStatusColor(status.temperature.status)}`}>
                      {getStatusIcon(status.temperature.status)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Droplets className="w-4 h-4 text-cyan-500" />
                      <span className="text-sm text-gray-700">{status.humidity.value}%</span>
                    </div>
                    <Badge className={`text-xs ${getStatusColor(status.humidity.status)}`}>
                      {getStatusIcon(status.humidity.status)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Cloud className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-gray-700">{status.co2.value} ppm</span>
                    </div>
                    <Badge className={`text-xs ${getStatusColor(status.co2.status)}`}>
                      {getStatusIcon(status.co2.status)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Lightbulb className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-gray-700">{status.light.value} μmol</span>
                    </div>
                    <Badge className={`text-xs ${getStatusColor(status.light.status)}`}>
                      {getStatusIcon(status.light.status)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Environmental Trends Chart */}
        <Card className="shadow-sm border border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-900">
              Environmental Trends - {selectedRoom === "all" ? "All Rooms" : selectedRoom}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData.slice(0, 50)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleString()}
                  />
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
                  <Line 
                    type="monotone" 
                    dataKey="co2Level" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    name="CO2 (ppm)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Room Comparison */}
        {selectedRoom === "all" && (
          <Card className="shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">Room Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={environmentalStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="room" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="temperature.value" fill="#3B82F6" name="Temperature (°F)" />
                    <Bar dataKey="humidity.value" fill="#06B6D4" name="Humidity (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
