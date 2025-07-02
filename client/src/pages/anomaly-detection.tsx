import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Eye, Droplets, Bug, Thermometer, Wind, Camera, TrendingDown, Shield, CheckCircle } from "lucide-react";

export default function AnomalyDetection() {
  const [selectedGrow, setSelectedGrow] = useState("all");

  // Fetch environmental readings and plant observations
  const { data: environmentalReadings = [] } = useQuery({
    queryKey: ['/api/environmental-readings'],
  });

  const { data: plantObservations = [] } = useQuery({
    queryKey: ['/api/plant-observations'],
  });

  // Mock anomaly detection data - in a real app this would come from AI analysis
  const anomalies = [
    {
      id: 1,
      type: "mold_risk",
      severity: "high",
      title: "High Mold Risk Detected - Flower Room A",
      description: "Humidity levels combined with temperature patterns indicate high probability of mold development within 48-72 hours",
      location: "Flower Room A",
      timestamp: "2025-07-02T08:15:00Z",
      confidence: 87,
      factors: [
        "Humidity >75% for 6+ hours",
        "Poor air circulation detected",
        "Temperature fluctuations >5°F",
        "High plant density area"
      ],
      recommendations: [
        "Increase exhaust fan speed immediately",
        "Reduce humidity to <60% within 4 hours",
        "Inspect plants for early mold signs",
        "Consider dehumidifier placement"
      ],
      status: "active"
    },
    {
      id: 2,
      type: "humidity_spike",
      severity: "medium",
      title: "Unusual Humidity Spike - Veg Room A",
      description: "Humidity increased by 25% in 2 hours, pattern inconsistent with normal watering cycles",
      location: "Veg Room A",
      timestamp: "2025-07-02T06:30:00Z",
      confidence: 73,
      factors: [
        "Rapid humidity increase from 55% to 80%",
        "No scheduled watering event",
        "Temperature remained stable",
        "Similar pattern detected 3 days ago"
      ],
      recommendations: [
        "Check for water leaks or overflow",
        "Inspect irrigation system for malfunctions",
        "Monitor for next 2 hours for pattern",
        "Review watering schedule settings"
      ],
      status: "investigating"
    },
    {
      id: 3,
      type: "pest_infestation",
      severity: "low",
      title: "Potential Pest Activity - Plant #42",
      description: "Image analysis detected suspicious leaf patterns consistent with spider mite activity",
      location: "Flower Room B",
      timestamp: "2025-07-02T05:45:00Z",
      confidence: 65,
      factors: [
        "Small white spots on leaves",
        "Pattern matches spider mite damage",
        "Affected area: 3 adjacent plants",
        "Environmental conditions favorable for mites"
      ],
      recommendations: [
        "Physical inspection of affected plants",
        "Check undersides of leaves with magnifier",
        "Isolate affected plants if confirmed",
        "Consider preventive treatment for adjacent plants"
      ],
      status: "resolved"
    },
    {
      id: 4,
      type: "nutrient_deficiency",
      severity: "medium",
      title: "Nitrogen Deficiency Pattern - Multiple Plants",
      description: "Leaf yellowing pattern and growth rate analysis suggests nitrogen deficiency developing across 12 plants",
      location: "Veg Room B",
      timestamp: "2025-07-01T20:15:00Z",
      confidence: 79,
      factors: [
        "Lower leaf yellowing progression",
        "Reduced growth rate (15% below expected)",
        "pH levels within range",
        "Last feeding 5 days ago"
      ],
      recommendations: [
        "Increase nitrogen in next feeding",
        "Check root health for nutrient uptake issues",
        "Test soil/medium pH more frequently",
        "Monitor response over next 3 days"
      ],
      status: "resolved"
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-red-100 text-red-800";
      case "investigating": return "bg-yellow-100 text-yellow-800";
      case "resolved": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "mold_risk": return Eye;
      case "humidity_spike": return Droplets;
      case "pest_infestation": return Bug;
      case "nutrient_deficiency": return TrendingDown;
      default: return AlertTriangle;
    }
  };

  const activeAnomalies = anomalies.filter(a => a.status === "active");
  const investigatingAnomalies = anomalies.filter(a => a.status === "investigating");
  const resolvedAnomalies = anomalies.filter(a => a.status === "resolved");

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Anomaly Detection</h1>
          <p className="text-gray-600 mt-2">AI-powered alerts for mold risks, humidity spikes, and pest infestations</p>
        </div>
        <Button variant="outline">
          <Camera className="h-4 w-4 mr-2" />
          Capture Images
        </Button>
      </div>

      {/* Alert Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{activeAnomalies.length}</div>
            <p className="text-xs text-red-600">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investigating</CardTitle>
            <Eye className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{investigatingAnomalies.length}</div>
            <p className="text-xs text-yellow-600">Under review</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{resolvedAnomalies.length}</div>
            <p className="text-xs text-green-600">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prevention Score</CardTitle>
            <Shield className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">82%</div>
            <p className="text-xs text-blue-600">Early detection rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      {activeAnomalies.length > 0 && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">🚨 Active Alerts - Immediate Action Required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeAnomalies.map((anomaly) => {
              const Icon = getTypeIcon(anomaly.type);
              return (
                <Alert key={anomaly.id} className="border-red-200 bg-red-50">
                  <Icon className="h-4 w-4 text-red-600" />
                  <AlertDescription className="ml-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-red-800">{anomaly.title}</div>
                        <div className="text-sm text-red-700 mt-1">{anomaly.description}</div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge className="bg-red-100 text-red-800">
                            {anomaly.confidence}% confidence
                          </Badge>
                          <Badge className="bg-gray-100 text-gray-800">
                            {anomaly.location}
                          </Badge>
                        </div>
                      </div>
                      <Button size="sm" className="ml-4">
                        Take Action
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Anomaly Details */}
      <Card>
        <CardHeader>
          <CardTitle>Anomaly Analysis</CardTitle>
          <CardDescription>Detailed breakdown of detected anomalies and AI recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All Anomalies</TabsTrigger>
              <TabsTrigger value="mold">Mold Risk</TabsTrigger>
              <TabsTrigger value="environmental">Environmental</TabsTrigger>
              <TabsTrigger value="pests">Pests & Disease</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4">
              <div className="space-y-4">
                {anomalies.map((anomaly) => {
                  const Icon = getTypeIcon(anomaly.type);
                  return (
                    <Card key={anomaly.id} className={`border ${getSeverityColor(anomaly.severity).includes('red') ? 'border-red-200' : getSeverityColor(anomaly.severity).includes('yellow') ? 'border-yellow-200' : 'border-gray-200'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <Icon className="h-5 w-5 mt-1 text-gray-600" />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-semibold">{anomaly.title}</h3>
                                <Badge className={getSeverityColor(anomaly.severity)}>
                                  {anomaly.severity}
                                </Badge>
                                <Badge className={getStatusColor(anomaly.status)}>
                                  {anomaly.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-3">{anomaly.description}</p>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-medium text-sm mb-2">Contributing Factors:</h4>
                                  <ul className="text-xs text-gray-600 space-y-1">
                                    {anomaly.factors.map((factor, idx) => (
                                      <li key={idx} className="flex items-center space-x-1">
                                        <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                                        <span>{factor}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium text-sm mb-2">AI Recommendations:</h4>
                                  <ul className="text-xs text-gray-600 space-y-1">
                                    {anomaly.recommendations.map((rec, idx) => (
                                      <li key={idx} className="flex items-center space-x-1">
                                        <div className="w-1 h-1 bg-cannabis-500 rounded-full"></div>
                                        <span>{rec}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right text-xs text-gray-500">
                            <div>{new Date(anomaly.timestamp).toLocaleDateString()}</div>
                            <div>{new Date(anomaly.timestamp).toLocaleTimeString()}</div>
                            <div className="mt-1 font-medium">{anomaly.confidence}% confidence</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="mold" className="mt-4">
              <div className="space-y-4">
                {anomalies.filter(a => a.type === "mold_risk").map((anomaly) => {
                  const Icon = getTypeIcon(anomaly.type);
                  return (
                    <Card key={anomaly.id} className="border border-red-200">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Icon className="h-5 w-5 text-red-600" />
                          <h3 className="font-semibold text-red-800">{anomaly.title}</h3>
                          <Badge className="bg-red-100 text-red-800">{anomaly.severity}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{anomaly.description}</p>
                        <div className="bg-red-50 p-3 rounded-lg">
                          <h4 className="font-medium text-sm text-red-800 mb-2">Immediate Actions Required:</h4>
                          <ul className="text-xs text-red-700 space-y-1">
                            {anomaly.recommendations.map((rec, idx) => (
                              <li key={idx}>• {rec}</li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="environmental" className="mt-4">
              <div className="space-y-4">
                {anomalies.filter(a => a.type.includes("humidity") || a.type.includes("temperature")).map((anomaly) => {
                  const Icon = getTypeIcon(anomaly.type);
                  return (
                    <Card key={anomaly.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Icon className="h-5 w-5 text-blue-600" />
                          <h3 className="font-semibold">{anomaly.title}</h3>
                          <Badge className={getSeverityColor(anomaly.severity)}>{anomaly.severity}</Badge>
                        </div>
                        <p className="text-sm text-gray-600">{anomaly.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="pests" className="mt-4">
              <div className="space-y-4">
                {anomalies.filter(a => a.type.includes("pest") || a.type.includes("deficiency")).map((anomaly) => {
                  const Icon = getTypeIcon(anomaly.type);
                  return (
                    <Card key={anomaly.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Icon className="h-5 w-5 text-orange-600" />
                          <h3 className="font-semibold">{anomaly.title}</h3>
                          <Badge className={getSeverityColor(anomaly.severity)}>{anomaly.severity}</Badge>
                        </div>
                        <p className="text-sm text-gray-600">{anomaly.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Detection Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Detection Performance</CardTitle>
          <CardDescription>AI model accuracy and prevention statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">94%</div>
              <div className="text-sm text-gray-600">Detection Accuracy</div>
              <div className="text-xs text-gray-500">Last 30 days</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">12hrs</div>
              <div className="text-sm text-gray-600">Avg Early Warning</div>
              <div className="text-xs text-gray-500">Before visible symptoms</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">78%</div>
              <div className="text-sm text-gray-600">Prevention Rate</div>
              <div className="text-xs text-gray-500">Issues avoided</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">3.2hrs</div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
              <div className="text-xs text-gray-500">Alert to action</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}