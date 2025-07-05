import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, ReferenceLine } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Thermometer, Droplets, Cloud, Lightbulb, AlertTriangle, CheckCircle, Building2, Plus, Upload, Wifi, TrendingUp, Target, Zap, DollarSign, ArrowRight, Clock, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { EnvironmentalReadingForm } from "@/components/forms";
import { ImportDialog } from "@/components/import";
import { Progress } from "@/components/ui/progress";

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

  // AI-Powered Environmental Insights with Prescriptive Actions
  const environmentalInsights = [
    {
      room: "Flower Room A",
      growName: "Purple Haze",
      stage: "Week 6 Flowering",
      currentMetrics: {
        temperature: { value: 75.2, optimal: "74-78°F", status: "optimal" },
        humidity: { value: 62.5, optimal: "45-55%", status: "warning" },
        co2: { value: 1200, optimal: "900-1000ppm", status: "high" },
        light: { value: 450, optimal: "400-500 PPFD", status: "optimal" }
      },
      aiInsights: {
        primaryConcern: "Humidity too high for late flowering",
        riskLevel: "medium",
        confidence: 87,
        predictedImpact: "12% quality loss risk",
        timeToAction: "24 hours",
        financialImpact: "$340 potential loss"
      },
      prescribedActions: [
        {
          priority: 1,
          action: "Reduce humidity to 48-52%",
          method: "Increase dehumidifier to 70% capacity",
          timeline: "Implement immediately",
          equipment: ["Dehumidifier Unit #2"],
          cost: "$15/day",
          expectedOutcome: "Prevent bud rot, maintain trichome quality"
        },
        {
          priority: 2,
          action: "Lower CO2 to 950ppm",
          method: "Reduce CO2 injection rate by 20%",
          timeline: "Over next 48 hours",
          equipment: ["CO2 Controller"],
          cost: "$8/day savings",
          expectedOutcome: "Optimize late-flower metabolism"
        }
      ]
    },
    {
      room: "Veg Room B",
      growName: "Blue Dream",
      stage: "Week 3 Vegetative",
      currentMetrics: {
        temperature: { value: 78.1, optimal: "75-80°F", status: "optimal" },
        humidity: { value: 58.3, optimal: "60-70%", status: "low" },
        co2: { value: 1150, optimal: "1200-1500ppm", status: "low" },
        light: { value: 380, optimal: "400-600 PPFD", status: "low" }
      },
      aiInsights: {
        primaryConcern: "Suboptimal growth conditions limiting yield",
        riskLevel: "low",
        confidence: 92,
        predictedImpact: "0.3g/sqft yield reduction",
        timeToAction: "3 days",
        financialImpact: "$180 revenue impact"
      },
      prescribedActions: [
        {
          priority: 1,
          action: "Increase humidity to 65%",
          method: "Add humidifier, reduce exhaust fan speed",
          timeline: "Today",
          equipment: ["Humidifier", "Exhaust Controller"],
          cost: "$12/day",
          expectedOutcome: "Boost transpiration, faster growth"
        },
        {
          priority: 2,
          action: "Increase light intensity to 450 PPFD",
          method: "Raise light power to 85%",
          timeline: "Gradually over 2 days",
          equipment: ["LED Controllers"],
          cost: "$18/day",
          expectedOutcome: "15% faster vegetative growth"
        }
      ]
    }
  ];

  // Outcome-Based Grouping Data
  const outcomeGroups = {
    yieldOptimization: {
      title: "Yield Optimization",
      icon: TrendingUp,
      color: "emerald",
      currentScore: 78,
      targetScore: 90,
      actions: [
        {
          title: "Optimize Light Schedule",
          impact: "+0.4g/sqft",
          confidence: 94,
          timeline: "3 days",
          cost: "$45",
          profit: "$280"
        },
        {
          title: "Adjust CO2 Timing",
          impact: "+0.2g/sqft", 
          confidence: 87,
          timeline: "1 day",
          cost: "$0",
          profit: "$140"
        }
      ]
    },
    qualityEnhancement: {
      title: "Quality Enhancement",
      icon: Target,
      color: "purple",
      currentScore: 85,
      targetScore: 95,
      actions: [
        {
          title: "Reduce Late-Flower Humidity",
          impact: "+8% terpenes",
          confidence: 91,
          timeline: "Immediate",
          cost: "$15/day",
          profit: "$320"
        },
        {
          title: "Temperature Drop Protocol",
          impact: "+2% THC",
          confidence: 78,
          timeline: "Week 7",
          cost: "$25/day",
          profit: "$450"
        }
      ]
    },
    riskMitigation: {
      title: "Risk Mitigation", 
      icon: Shield,
      color: "red",
      currentScore: 92,
      targetScore: 98,
      actions: [
        {
          title: "Mold Prevention Protocol",
          impact: "99% risk reduction",
          confidence: 96,
          timeline: "Ongoing",
          cost: "$20/day",
          profit: "$2,400 saved"
        }
      ]
    }
  };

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

          {/* Environment Tab Content - New Action-Oriented Design */}
          <TabsContent value="environment" className="space-y-6">
            
            {/* Outcome-Based Action Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {Object.entries(outcomeGroups).map(([key, group]) => {
                const IconComponent = group.icon;
                return (
                  <Card key={key} className={`border-l-4 border-l-${group.color}-500 shadow-sm hover:shadow-md transition-shadow`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <IconComponent className={`w-5 h-5 text-${group.color}-600`} />
                          <CardTitle className="text-sm font-semibold">{group.title}</CardTitle>
                        </div>
                        <Badge variant="outline" className={`text-${group.color}-700 border-${group.color}-300`}>
                          {group.currentScore}%
                        </Badge>
                      </div>
                      <Progress value={group.currentScore} className="h-2" />
                      <p className="text-xs text-gray-500">Target: {group.targetScore}%</p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {group.actions.map((action: any, idx: number) => (
                        <div key={idx} className="p-3 bg-gray-50 rounded-lg border">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-medium text-gray-900">{action.title}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {action.confidence}% confidence
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <div className="flex items-center space-x-1">
                              <TrendingUp className="w-3 h-3 text-green-600" />
                              <span>{action.impact}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <DollarSign className="w-3 h-3 text-blue-600" />
                              <span>{action.profit}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-3 h-3 text-purple-600" />
                              <span>{action.timeline}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Target className="w-3 h-3 text-orange-600" />
                              <span>{action.cost}</span>
                            </div>
                          </div>
                          <Button size="sm" className={`w-full mt-2 bg-${group.color}-600 hover:bg-${group.color}-700 text-white`}>
                            Implement Action
                          </Button>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Room-Specific AI Insights */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Room Analysis & Prescribed Actions</h2>
              
              {environmentalInsights.map((room: any, index: number) => (
                <Card key={index} className="shadow-lg border border-gray-200 overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold text-gray-900">{room.room}</CardTitle>
                        <p className="text-sm text-gray-600">{room.growName} • {room.stage}</p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={room.aiInsights.riskLevel === "high" ? "destructive" : 
                                  room.aiInsights.riskLevel === "medium" ? "secondary" : "default"}
                          className="mb-1"
                        >
                          {room.aiInsights.riskLevel.toUpperCase()} RISK
                        </Badge>
                        <p className="text-xs text-gray-500">{room.aiInsights.confidence}% AI confidence</p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-6">
                    {/* AI Analysis Panel */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      
                      {/* Current Metrics with Smart Annotations */}
                      <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                          <Thermometer className="w-4 h-4" />
                          <span>Current Conditions</span>
                        </h3>
                        
                        <div className="space-y-3">
                          {Object.entries(room.currentMetrics).map(([metric, data]: [string, any]) => {
                            const getIcon = (metric: string) => {
                              switch(metric) {
                                case 'temperature': return <Thermometer className="w-4 h-4 text-red-500" />;
                                case 'humidity': return <Droplets className="w-4 h-4 text-blue-500" />;
                                case 'co2': return <Cloud className="w-4 h-4 text-green-500" />;
                                case 'light': return <Lightbulb className="w-4 h-4 text-yellow-500" />;
                                default: return null;
                              }
                            };
                            
                            const getStatusColor = (status: string) => {
                              switch(status) {
                                case 'optimal': return 'border-green-200 bg-green-50';
                                case 'warning': return 'border-yellow-200 bg-yellow-50';
                                case 'high': case 'low': return 'border-orange-200 bg-orange-50';
                                default: return 'border-gray-200 bg-gray-50';
                              }
                            };
                            
                            return (
                              <div key={metric} className={`p-3 rounded-lg border ${getStatusColor(data.status)}`}>
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center space-x-2">
                                    {getIcon(metric)}
                                    <span className="font-medium capitalize">{metric}</span>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {data.status}
                                  </Badge>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="font-semibold">{data.value}{metric === 'temperature' ? '°F' : metric === 'humidity' ? '%' : metric === 'co2' ? ' ppm' : ' PPFD'}</span>
                                  <span className="text-gray-600">Optimal: {data.optimal}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* AI Insights & Financial Impact */}
                      <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                          <Zap className="w-4 h-4" />
                          <span>AI Analysis</span>
                        </h3>
                        
                        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2">{room.aiInsights.primaryConcern}</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-600">Predicted Impact</p>
                              <p className="font-semibold text-orange-700">{room.aiInsights.predictedImpact}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Financial Risk</p>
                              <p className="font-semibold text-red-700">{room.aiInsights.financialImpact}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Time to Action</p>
                              <p className="font-semibold text-purple-700">{room.aiInsights.timeToAction}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">AI Confidence</p>
                              <p className="font-semibold text-blue-700">{room.aiInsights.confidence}%</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Prescribed Actions */}
                    <div className="mt-6">
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <Target className="w-4 h-4" />
                        <span>Prescribed Actions</span>
                      </h3>
                      
                      <div className="space-y-3">
                        {room.prescribedActions.map((action: any, actionIdx: number) => (
                          <div key={actionIdx} className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority {action.priority}
                                  </Badge>
                                  <h4 className="font-medium text-gray-900">{action.action}</h4>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{action.method}</p>
                                <p className="text-xs text-blue-600 font-medium">{action.expectedOutcome}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-xs">
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-purple-600" />
                                <span>{action.timeline}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <DollarSign className="w-3 h-3 text-green-600" />
                                <span>{action.cost}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Zap className="w-3 h-3 text-orange-600" />
                                <span>{action.equipment.join(', ')}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <TrendingUp className="w-3 h-3 text-blue-600" />
                                <span>Impact: High</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                className={`flex-1 ${action.priority === 1 ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                              >
                                <ArrowRight className="w-3 h-3 mr-1" />
                                Execute Action
                              </Button>
                              <Button size="sm" variant="outline" className="text-xs">
                                Schedule
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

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
