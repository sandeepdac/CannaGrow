import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Thermometer, Droplets, Cloud, Lightbulb, AlertTriangle, CheckCircle, Building2, Plus, Upload, Wifi } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { EnvironmentalReadingForm } from "@/components/forms";
import { ImportDialog } from "@/components/import";

// Mock data for Rooms functionality based on Excel structure
const mockRoomsData = [
  { date: "2024-04-01", temperature: 72.5, relativeHumidity: 65.2, dewPoint: 58.3, co2: 1150, lsiRed: 85.7 },
  { date: "2024-04-02", temperature: 73.1, relativeHumidity: 64.8, dewPoint: 58.9, co2: 1180, lsiRed: 87.2 },
  { date: "2024-04-03", temperature: 71.8, relativeHumidity: 66.1, dewPoint: 57.8, co2: 1120, lsiRed: 84.3 },
  { date: "2024-04-04", temperature: 72.9, relativeHumidity: 65.5, dewPoint: 59.1, co2: 1165, lsiRed: 86.8 },
  { date: "2024-04-05", temperature: 73.4, relativeHumidity: 64.2, dewPoint: 59.6, co2: 1195, lsiRed: 88.1 },
  { date: "2024-04-06", temperature: 72.2, relativeHumidity: 65.8, dewPoint: 58.5, co2: 1135, lsiRed: 85.0 },
  { date: "2024-04-07", temperature: 71.5, relativeHumidity: 66.7, dewPoint: 57.2, co2: 1105, lsiRed: 83.6 },
  { date: "2024-04-08", temperature: 73.0, relativeHumidity: 64.9, dewPoint: 59.2, co2: 1170, lsiRed: 87.5 },
  { date: "2024-04-09", temperature: 72.7, relativeHumidity: 65.3, dewPoint: 58.8, co2: 1155, lsiRed: 86.2 },
  { date: "2024-04-10", temperature: 73.2, relativeHumidity: 64.6, dewPoint: 59.4, co2: 1185, lsiRed: 87.9 },
  { date: "2024-04-11", temperature: 71.9, relativeHumidity: 66.0, dewPoint: 58.0, co2: 1125, lsiRed: 84.7 },
  { date: "2024-04-12", temperature: 72.8, relativeHumidity: 65.1, dewPoint: 58.9, co2: 1160, lsiRed: 86.5 },
  { date: "2024-04-13", temperature: 73.5, relativeHumidity: 64.0, dewPoint: 59.8, co2: 1200, lsiRed: 88.4 },
  { date: "2024-04-14", temperature: 72.1, relativeHumidity: 65.9, dewPoint: 58.4, co2: 1130, lsiRed: 84.9 },
  { date: "2024-04-15", temperature: 71.7, relativeHumidity: 66.4, dewPoint: 57.5, co2: 1110, lsiRed: 83.8 },
  { date: "2024-04-16", temperature: 72.9, relativeHumidity: 65.0, dewPoint: 59.0, co2: 1165, lsiRed: 86.7 },
  { date: "2024-04-17", temperature: 73.1, relativeHumidity: 64.7, dewPoint: 59.3, co2: 1175, lsiRed: 87.3 },
  { date: "2024-04-18", temperature: 72.4, relativeHumidity: 65.6, dewPoint: 58.6, co2: 1145, lsiRed: 85.4 },
  { date: "2024-04-19", temperature: 71.6, relativeHumidity: 66.5, dewPoint: 57.3, co2: 1100, lsiRed: 83.5 },
  { date: "2024-04-20", temperature: 73.3, relativeHumidity: 64.4, dewPoint: 59.5, co2: 1190, lsiRed: 88.0 },
  { date: "2024-04-21", temperature: 72.6, relativeHumidity: 65.4, dewPoint: 58.7, co2: 1150, lsiRed: 85.9 },
  { date: "2024-04-22", temperature: 73.0, relativeHumidity: 64.8, dewPoint: 59.1, co2: 1170, lsiRed: 87.1 },
  { date: "2024-04-23", temperature: 72.0, relativeHumidity: 66.2, dewPoint: 58.1, co2: 1120, lsiRed: 84.6 },
  { date: "2024-04-24", temperature: 71.8, relativeHumidity: 66.3, dewPoint: 57.7, co2: 1115, lsiRed: 84.2 },
  { date: "2024-04-25", temperature: 73.2, relativeHumidity: 64.5, dewPoint: 59.4, co2: 1180, lsiRed: 87.8 },
  { date: "2024-04-26", temperature: 72.5, relativeHumidity: 65.7, dewPoint: 58.4, co2: 1140, lsiRed: 85.3 },
  { date: "2024-04-27", temperature: 73.4, relativeHumidity: 64.1, dewPoint: 59.7, co2: 1195, lsiRed: 88.2 },
  { date: "2024-04-28", temperature: 72.3, relativeHumidity: 65.8, dewPoint: 58.5, co2: 1135, lsiRed: 85.1 },
  { date: "2024-04-29", temperature: 71.9, relativeHumidity: 66.1, dewPoint: 58.0, co2: 1125, lsiRed: 84.8 },
  { date: "2024-04-30", temperature: 73.1, relativeHumidity: 64.6, dewPoint: 59.2, co2: 1175, lsiRed: 87.4 }
];

export default function Environment() {
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [timeRange, setTimeRange] = useState("7days");
  
  // Rooms tab state
  const [selectedFacility, setSelectedFacility] = useState("Facility1");
  const [selectedRoomTab, setSelectedRoomTab] = useState("Room1");
  const [dateRange, setDateRange] = useState({ from: "2024-04-01", to: "2024-04-30" });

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
  
  // Mock environmental chart data for Environment tab
  const mockEnvironmentalData = [
    { timestamp: "2024-07-01", temperature: 75.2, humidity: 62.5, co2Level: 1200 },
    { timestamp: "2024-07-02", temperature: 76.1, humidity: 61.8, co2Level: 1180 },
    { timestamp: "2024-07-03", temperature: 74.8, humidity: 63.2, co2Level: 1220 },
    { timestamp: "2024-07-04", temperature: 75.5, humidity: 62.0, co2Level: 1190 },
    { timestamp: "2024-07-05", temperature: 76.3, humidity: 61.5, co2Level: 1210 }
  ];
  
  // Filter Rooms data based on selected facility and room
  const filteredRoomsData = mockRoomsData.filter(item => {
    const itemDate = new Date(item.date);
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    return itemDate >= fromDate && itemDate <= toDate;
  });

  // Mock environmental status data for demonstration
  const environmentalStatus = [
    {
      room: "Flower Room A",
      growName: "Purple Haze",
      temperature: { value: 75.2, status: "optimal" },
      humidity: { value: 62.5, status: "optimal" },
      co2: { value: 1200, status: "optimal" },
      light: { value: 450, status: "optimal" }
    },
    {
      room: "Veg Room B", 
      growName: "Blue Dream",
      temperature: { value: 78.1, status: "warning" },
      humidity: { value: 58.3, status: "optimal" },
      co2: { value: 1150, status: "optimal" },
      light: { value: 380, status: "warning" }
    },
    {
      room: "Clone Room C",
      growName: "OG Kush",
      temperature: { value: 72.8, status: "optimal" },
      humidity: { value: 68.7, status: "optimal" },
      co2: { value: 1080, status: "optimal" },
      light: { value: 320, status: "warning" }
    }
  ];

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
            <h1 className="text-2xl font-bold text-gray-900">Rooms & Environment</h1>
            <p className="text-sm text-gray-600">Comprehensive environmental monitoring and room analytics</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Rooms & Environment</h1>
            <p className="text-sm text-gray-600">Comprehensive environmental monitoring and room analytics</p>
          </div>
          <div className="flex gap-3">
            <ImportDialog
              importType="environmental-readings"
              trigger={
                <Button variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50">
                  <Upload className="w-4 h-4 mr-2" />
                  Import Data
                </Button>
              }
            />
            <Button 
              variant="outline" 
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
              onClick={() => window.location.href = '/iot-integration'}
            >
              <Wifi className="w-4 h-4 mr-2" />
              IoT Sensors
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Reading
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <EnvironmentalReadingForm />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="p-6">
        <Tabs defaultValue="environment" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="environment" className="flex items-center space-x-2">
              <Thermometer className="w-4 h-4" />
              <span>Environment</span>
            </TabsTrigger>
            <TabsTrigger value="rooms" className="flex items-center space-x-2">
              <Building2 className="w-4 h-4" />
              <span>Rooms</span>
            </TabsTrigger>
          </TabsList>

          {/* Environment Tab Content */}
          <TabsContent value="environment" className="space-y-6">
            {/* Environment Controls */}
            <div className="flex items-center justify-end space-x-4">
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

            {/* Current Status Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {environmentalStatus.map((status: any, index: number) => (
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
                <LineChart data={mockEnvironmentalData}>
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
          </TabsContent>

          {/* Rooms Tab Content */}
          <TabsContent value="rooms" className="space-y-6">
            {/* Rooms Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Select value={selectedFacility} onValueChange={setSelectedFacility}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Facility1">Facility 1</SelectItem>
                    <SelectItem value="Facility2">Facility 2</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedRoomTab} onValueChange={setSelectedRoomTab}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Room1">Room 1</SelectItem>
                    <SelectItem value="Room2">Room 2</SelectItem>
                    <SelectItem value="Room3">Room 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Date Range:</span>
                <Button variant="outline" size="sm" onClick={() => setDateRange({ from: "2024-04-01", to: "2024-04-15" })}>
                  Apr 1-15
                </Button>
                <Button variant="outline" size="sm" onClick={() => setDateRange({ from: "2024-04-16", to: "2024-04-30" })}>
                  Apr 16-30
                </Button>
              </div>
            </div>

            {/* Rooms Time Series Chart */}
            <Card className="shadow-sm border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-medium text-gray-900">
                  Time Series Environmental Data - {selectedFacility} / {selectedRoomTab}
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Temperature, Relative Humidity, Dew Point, CO2, and LSI readings over time
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredRoomsData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        className="text-xs"
                      />
                      <YAxis yAxisId="left" orientation="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                          month: 'long', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                        formatter={(value: any, name: string) => {
                          const unit = name.includes('CO2') ? ' ppm' : 
                                      name.includes('Temperature') || name.includes('Dew Point') ? '°F' : 
                                      name.includes('Humidity') || name.includes('LSI') ? '%' : '';
                          return [value.toFixed(1) + unit, name];
                        }}
                        contentStyle={{
                          backgroundColor: '#1f2937',
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#f9fafb'
                        }}
                      />
                      <Legend />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="temperature" 
                        stroke="#ef4444" 
                        strokeWidth={2}
                        name="Temperature (°F)"
                        dot={false}
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="relativeHumidity" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        name="Relative Humidity (%)"
                        dot={false}
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="dewPoint" 
                        stroke="#06b6d4" 
                        strokeWidth={2}
                        name="Dew Point (°F)"
                        dot={false}
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="lsiRed" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        name="LSI Red (%)"
                        dot={false}
                      />
                      <Line 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="co2" 
                        stroke="#f59e0b" 
                        strokeWidth={2}
                        name="CO2 (ppm)"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Environmental Metrics Summary */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-800">Avg Temperature</p>
                      <p className="text-2xl font-bold text-red-900">72.6°F</p>
                    </div>
                    <Thermometer className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-800">Avg Humidity</p>
                      <p className="text-2xl font-bold text-blue-900">65.2%</p>
                    </div>
                    <Droplets className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-cyan-50 to-cyan-100 border-cyan-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-cyan-800">Avg Dew Point</p>
                      <p className="text-2xl font-bold text-cyan-900">58.6°F</p>
                    </div>
                    <Cloud className="w-8 h-8 text-cyan-600" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-800">Avg CO2</p>
                      <p className="text-2xl font-bold text-yellow-900">1155 ppm</p>
                    </div>
                    <Cloud className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-800">Avg LSI Red</p>
                      <p className="text-2xl font-bold text-green-900">86.1%</p>
                    </div>
                    <Lightbulb className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
