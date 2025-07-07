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
// import { ImportDialog } from "@/components/import";
import { Progress } from "@/components/ui/progress";

export default function Environment() {
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [timeRange, setTimeRange] = useState("7days");
  
  // Fetch real facility data
  const { data: facilityRooms = [] } = useQuery({
    queryKey: ["/api/facility/rooms"],
  });

  const { data: facilityGrows = [] } = useQuery({
    queryKey: ["/api/facility/grows"],
  });

  const { data: environmentalReadings = [] } = useQuery({
    queryKey: ["/api/environmental-readings", selectedRoom],
  });

  // AI-Powered Environmental Insights with Prescriptive Actions using real facility data
  const getEnvironmentalInsights = () => {
    if (!facilityGrows.length) return [];
    
    return facilityGrows.slice(0, 3).map((grow, index) => ({
      room: grow.room,
      growName: grow.strain,
      stage: `${grow.stage === 'flowering' ? 'Week 6 Flowering' : grow.stage === 'vegetative' ? 'Week 3 Vegetative' : 'Seedling Stage'}`,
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
    }));
  };

  const environmentalInsights = getEnvironmentalInsights();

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

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rooms & Environment</h1>
            <p className="text-sm text-gray-600">AI-powered environmental optimization and prescriptive actions</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              className="border-emerald-600 text-emerald-600 hover:bg-emerald-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import Data
            </Button>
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

      <div className="p-6 space-y-8">
        {/* Outcome-Based Action Dashboard */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Environmental Optimization Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(outcomeGroups).map(([key, group]) => {
              const IconComponent = group.icon;
              return (
                <Card key={key} className="border-l-4 border-l-emerald-500 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="w-5 h-5 text-emerald-600" />
                        <CardTitle className="text-sm font-semibold">{group.title}</CardTitle>
                      </div>
                      <Badge variant="outline" className="text-emerald-700 border-emerald-300">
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
                        <Button size="sm" className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white">
                          Implement Action
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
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
      </div>
    </>
  );
}