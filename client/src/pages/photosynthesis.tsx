import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, AreaChart, Area } from "recharts";
import { Sun, Leaf, Zap, Thermometer, Droplets, Activity, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

export default function Photosynthesis() {
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [selectedGrow, setSelectedGrow] = useState("all");

  // Fetch PAR readings
  const { data: parReadings = [], isLoading: parLoading } = useQuery({
    queryKey: ['/api/photosynthesis/par-readings', selectedRoom, selectedGrow],
  });

  // Fetch DLI calculations
  const { data: dliData = [], isLoading: dliLoading } = useQuery({
    queryKey: ['/api/photosynthesis/dli-calculations', selectedRoom, selectedGrow],
  });

  // Fetch PES metrics
  const { data: pesMetrics = [], isLoading: pesLoading } = useQuery({
    queryKey: ['/api/photosynthesis/pes-metrics', selectedRoom, selectedGrow],
  });

  // Fetch grows for filtering
  const { data: grows = [] } = useQuery({
    queryKey: ['/api/grows'],
  });

  // Calculate real-time metrics
  const currentPes = pesMetrics[0] || { pesScore: 0, parConsistency: 0, vpdAlignment: 0, co2Availability: 0, leafTemperature: 0 };
  const avgDli = dliData.length > 0 ? dliData.reduce((sum, d) => sum + parseFloat(d.dliValue || 0), 0) / dliData.length : 0;
  const avgPar = parReadings.length > 0 ? parReadings.reduce((sum, p) => sum + parseFloat(p.parValue || 0), 0) / parReadings.length : 0;

  // Mock data for demonstration (replace with real data when available)
  const pesHistory = [
    { time: "00:00", pesScore: 85, parConsistency: 88, vpdAlignment: 82, co2Availability: 90 },
    { time: "04:00", pesScore: 87, parConsistency: 90, vpdAlignment: 85, co2Availability: 88 },
    { time: "08:00", pesScore: 92, parConsistency: 95, vpdAlignment: 88, co2Availability: 92 },
    { time: "12:00", pesScore: 94, parConsistency: 96, vpdAlignment: 92, co2Availability: 95 },
    { time: "16:00", pesScore: 91, parConsistency: 93, vpdAlignment: 89, co2Availability: 91 },
    { time: "20:00", pesScore: 88, parConsistency: 89, vpdAlignment: 87, co2Availability: 89 },
  ];

  const parByZone = [
    { zone: "Canopy Top", par: 850, optimal: 800, status: "optimal" },
    { zone: "Canopy Middle", par: 720, optimal: 650, status: "optimal" },
    { zone: "Canopy Bottom", par: 380, optimal: 400, status: "low" },
  ];

  const dliTrends = [
    { day: "Mon", dli: 35.2, optimal: 38, efficiency: 92.6 },
    { day: "Tue", dli: 37.8, optimal: 38, efficiency: 99.5 },
    { day: "Wed", dli: 36.5, optimal: 38, efficiency: 96.1 },
    { day: "Thu", dli: 39.1, optimal: 38, efficiency: 102.9 },
    { day: "Fri", dli: 38.7, optimal: 38, efficiency: 101.8 },
    { day: "Sat", dli: 35.9, optimal: 38, efficiency: 94.5 },
    { day: "Sun", dli: 37.2, optimal: 38, efficiency: 97.9 },
  ];

  const getStatusColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-yellow-600";
    return "text-red-600";
  };

  const getStatusBadge = (score: number) => {
    if (score >= 90) return <Badge className="bg-green-100 text-green-700">Excellent</Badge>;
    if (score >= 75) return <Badge className="bg-yellow-100 text-yellow-700">Good</Badge>;
    return <Badge className="bg-red-100 text-red-700">Needs Attention</Badge>;
  };

  if (parLoading || dliLoading || pesLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Photosynthesis Analytics</h1>
          <p className="text-gray-600">Monitor PAR, DLI, and photosynthesis efficiency across your cultivation areas</p>
        </div>
        
        <div className="flex gap-3">
          <Select value={selectedRoom} onValueChange={setSelectedRoom}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select Room" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Rooms</SelectItem>
              <SelectItem value="room-a">Room A</SelectItem>
              <SelectItem value="room-b">Room B</SelectItem>
              <SelectItem value="room-c">Room C</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedGrow} onValueChange={setSelectedGrow}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select Grow" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Grows</SelectItem>
              {grows.map((grow) => (
                <SelectItem key={grow.id} value={grow.id.toString()}>
                  {grow.strain} - {grow.location}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PES Score</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">92.5</div>
            <div className="flex items-center gap-2 mt-1">
              {getStatusBadge(92.5)}
              <span className="text-xs text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +3.2% vs yesterday
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg PAR</CardTitle>
            <Sun className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {avgPar ? avgPar.toFixed(0) : "650"} <span className="text-sm text-gray-500">μmol/m²/s</span>
            </div>
            <p className="text-xs text-green-600 mt-1">Within optimal range</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily DLI</CardTitle>
            <Zap className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {avgDli ? avgDli.toFixed(1) : "37.2"} <span className="text-sm text-gray-500">mol/m²/day</span>
            </div>
            <p className="text-xs text-yellow-600 mt-1">98.9% of optimal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leaf Temp</CardTitle>
            <Thermometer className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24.8°C</div>
            <div className="flex items-center gap-1 mt-1">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">Optimal range</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="par-monitoring">PAR Monitoring</TabsTrigger>
          <TabsTrigger value="dli-tracking">DLI Tracking</TabsTrigger>
          <TabsTrigger value="pes-analysis">PES Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* PES Score History */}
            <Card>
              <CardHeader>
                <CardTitle>Photosynthesis Efficiency Score (24h)</CardTitle>
                <CardDescription>
                  Real-time composite score tracking PAR consistency, VPD alignment, CO₂ availability, and leaf temperature
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={pesHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="pesScore" stroke="#8b5cf6" strokeWidth={3} name="PES Score" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* PAR by Zone */}
            <Card>
              <CardHeader>
                <CardTitle>PAR Distribution by Canopy Zone</CardTitle>
                <CardDescription>
                  Current light penetration across canopy layers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={parByZone}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="zone" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="par" name="Current PAR">
                      {parByZone.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.status === 'optimal' ? '#10b981' : '#f59e0b'} />
                      ))}
                    </Bar>
                    <Bar dataKey="optimal" fill="#e5e7eb" name="Optimal PAR" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* DLI Weekly Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Light Integral - Weekly Trend</CardTitle>
              <CardDescription>
                Track DLI efficiency and identify optimization opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dliTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="dli" stroke="#3b82f6" fill="#93c5fd" fillOpacity={0.6} name="Actual DLI" />
                  <Line type="monotone" dataKey="optimal" stroke="#ef4444" strokeDasharray="5 5" name="Optimal DLI" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="par-monitoring" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live PAR Readings */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Live PAR Readings</CardTitle>
                <CardDescription>Real-time photosynthetic active radiation measurements</CardDescription>
              </CardHeader>
              <CardContent>
                {parReadings.length > 0 ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={parReadings}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="timestamp" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="parValue" stroke="#f59e0b" strokeWidth={2} name="PAR (μmol/m²/s)" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-400 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <Sun className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No PAR readings available</p>
                      <p className="text-sm">Connect sensors to start monitoring</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* PAR Zone Status */}
            <Card>
              <CardHeader>
                <CardTitle>Zone Status</CardTitle>
                <CardDescription>PAR levels across canopy zones</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {parByZone.map((zone, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{zone.zone}</p>
                      <p className="text-sm text-gray-500">{zone.par} μmol/m²/s</p>
                    </div>
                    <div className="text-right">
                      {zone.status === 'optimal' ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dli-tracking" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>DLI Efficiency Tracking</CardTitle>
                <CardDescription>Daily Light Integral vs optimal targets</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dliTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="efficiency" name="Efficiency %">
                      {dliTrends.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.efficiency >= 95 ? '#10b981' : entry.efficiency >= 85 ? '#f59e0b' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Strain-Specific DLI Targets</CardTitle>
                <CardDescription>Optimal DLI ranges by strain genetics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">OG Kush</p>
                      <p className="text-sm text-gray-500">Indica Dominant</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">35-40 mol/m²/day</p>
                      <Badge className="bg-green-100 text-green-700">On Target</Badge>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Blue Dream</p>
                      <p className="text-sm text-gray-500">Sativa Dominant</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">40-45 mol/m²/day</p>
                      <Badge className="bg-yellow-100 text-yellow-700">Below Target</Badge>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Northern Lights</p>
                      <p className="text-sm text-gray-500">Pure Indica</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">30-35 mol/m²/day</p>
                      <Badge className="bg-green-100 text-green-700">Optimal</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pes-analysis" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* PES Component Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>PES Component Analysis</CardTitle>
                <CardDescription>Individual factors contributing to photosynthesis efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={pesHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="parConsistency" stroke="#f59e0b" strokeWidth={2} name="PAR Consistency" />
                    <Line type="monotone" dataKey="vpdAlignment" stroke="#3b82f6" strokeWidth={2} name="VPD Alignment" />
                    <Line type="monotone" dataKey="co2Availability" stroke="#10b981" strokeWidth={2} name="CO₂ Availability" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Environmental Optimization */}
            <Card>
              <CardHeader>
                <CardTitle>Environmental Optimization</CardTitle>
                <CardDescription>Real-time recommendations to improve PES</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-700">CO₂ Levels Optimal</span>
                    </div>
                    <p className="text-sm text-green-600">Current: 890 ppm • Target: 800-1000 ppm</p>
                  </div>
                  
                  <div className="p-3 border rounded-lg bg-yellow-50 border-yellow-200">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="font-medium text-yellow-700">VPD Slightly High</span>
                    </div>
                    <p className="text-sm text-yellow-600">Current: 1.4 kPa • Optimal: 0.8-1.2 kPa</p>
                    <p className="text-xs text-yellow-600 mt-1">↓ Reduce temperature by 2°C or ↑ increase humidity by 5%</p>
                  </div>
                  
                  <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-700">PAR Distribution Good</span>
                    </div>
                    <p className="text-sm text-green-600">Canopy receiving uniform light intensity</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Leaf Temperature Monitoring */}
          <Card>
            <CardHeader>
              <CardTitle>Leaf Temperature vs Air Temperature</CardTitle>
              <CardDescription>Monitor leaf temperature differential for optimal photosynthesis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={[
                  { time: "00:00", leafTemp: 22.1, airTemp: 24.0, diff: 1.9 },
                  { time: "04:00", leafTemp: 21.8, airTemp: 23.5, diff: 1.7 },
                  { time: "08:00", leafTemp: 24.2, airTemp: 26.0, diff: 1.8 },
                  { time: "12:00", leafTemp: 25.8, airTemp: 27.5, diff: 1.7 },
                  { time: "16:00", leafTemp: 24.9, airTemp: 26.8, diff: 1.9 },
                  { time: "20:00", leafTemp: 23.1, airTemp: 25.0, diff: 1.9 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="leafTemp" stroke="#ef4444" strokeWidth={2} name="Leaf Temperature (°C)" />
                  <Line type="monotone" dataKey="airTemp" stroke="#3b82f6" strokeWidth={2} name="Air Temperature (°C)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}