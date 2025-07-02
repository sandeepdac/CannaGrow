import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, AlertTriangle, Clock, Shield, FileX, Tag, Scale, Truck } from "lucide-react";

export default function ComplianceAlerts() {
  const [selectedProvider, setSelectedProvider] = useState("all");

  // Fetch compliance data
  const { data: integrations = [] } = useQuery({
    queryKey: ['/api/compliance/integrations'],
  });

  const { data: trackAndTrace = [] } = useQuery({
    queryKey: ['/api/compliance/track-and-trace'],
  });

  const { data: discrepancies = [] } = useQuery({
    queryKey: ['/api/compliance/discrepancy-reports'],
  });

  // Mock compliance alerts - in real app this would come from AI analysis
  const complianceAlerts = [
    {
      id: 1,
      type: "tag_mismatch",
      severity: "high",
      title: "Tag Number Mismatch - Plant Transfers",
      description: "AI detected 3 plants with mismatched tag numbers between internal system and Metrc",
      provider: "metrc",
      location: "Flower Room A",
      timestamp: "2025-07-02T08:30:00Z",
      confidence: 92,
      affectedItems: ["PLANT001", "PLANT007", "PLANT012"],
      regulatoryRisk: "Medium - Potential compliance violation if not resolved within 24 hours",
      recommendations: [
        "Verify physical tags on affected plants",
        "Update Metrc records to match actual tag numbers",
        "Investigate tagging process for systematic errors",
        "Submit corrective action report to state authorities"
      ],
      status: "active",
      autoResolvable: false
    },
    {
      id: 2,
      type: "movement_irregularity",
      severity: "medium",
      title: "Unusual Plant Movement Pattern",
      description: "AI detected plant movements that don't align with standard cultivation workflows",
      provider: "biotrack",
      location: "Multiple Rooms",
      timestamp: "2025-07-02T06:45:00Z",
      confidence: 78,
      affectedItems: ["BT001234", "BT001235"],
      regulatoryRisk: "Low - May indicate process inconsistencies",
      recommendations: [
        "Review movement logs for accuracy",
        "Verify all transfers were properly recorded",
        "Update staff training on movement procedures",
        "Implement additional verification steps"
      ],
      status: "investigating",
      autoResolvable: true
    },
    {
      id: 3,
      type: "failed_test_prediction",
      severity: "high",
      title: "High Risk of COA Test Failure",
      description: "AI analysis of cultivation data predicts 85% probability of failing microbial testing",
      provider: "internal",
      location: "Harvest Batch #42",
      timestamp: "2025-07-02T05:20:00Z",
      confidence: 85,
      affectedItems: ["Batch-042"],
      regulatoryRisk: "High - Failed tests require destruction and reporting",
      recommendations: [
        "Increase sampling frequency for affected batch",
        "Review environmental controls during flowering",
        "Consider additional remediation testing",
        "Prepare contingency plan for potential failure"
      ],
      status: "active",
      autoResolvable: false
    },
    {
      id: 4,
      type: "sync_discrepancy",
      severity: "low",
      title: "Weight Discrepancy in Sync Data",
      description: "Minor weight differences detected between internal records and state tracking system",
      provider: "canix",
      location: "Storage Area",
      timestamp: "2025-07-01T22:15:00Z",
      confidence: 71,
      affectedItems: ["CX001234"],
      regulatoryRisk: "Very Low - Within acceptable tolerance range",
      recommendations: [
        "Verify scale calibration",
        "Update weights in next sync cycle",
        "Review weighing procedures",
        "Document variance in audit log"
      ],
      status: "resolved",
      autoResolvable: true
    },
    {
      id: 5,
      type: "transfer_deadline",
      severity: "medium",
      title: "Transfer Manifest Deadline Approaching",
      description: "AI detected transfers that must be manifested within next 8 hours per regulations",
      provider: "metrc",
      location: "Distribution Center",
      timestamp: "2025-07-02T07:00:00Z",
      confidence: 98,
      affectedItems: ["TRANS-2025-001", "TRANS-2025-002"],
      regulatoryRisk: "Medium - Late manifests result in compliance violations",
      recommendations: [
        "Complete transfer manifests immediately",
        "Verify destination facility information",
        "Confirm transport vehicle details",
        "Submit manifests before deadline"
      ],
      status: "active",
      autoResolvable: false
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
      case "tag_mismatch": return Tag;
      case "movement_irregularity": return Truck;
      case "failed_test_prediction": return FileX;
      case "sync_discrepancy": return Scale;
      case "transfer_deadline": return Clock;
      default: return AlertTriangle;
    }
  };

  const getRiskColor = (risk: string) => {
    if (risk.startsWith("High")) return "text-red-600";
    if (risk.startsWith("Medium")) return "text-yellow-600";
    return "text-green-600";
  };

  const activeAlerts = complianceAlerts.filter(a => a.status === "active");
  const investigatingAlerts = complianceAlerts.filter(a => a.status === "investigating");
  const resolvedAlerts = complianceAlerts.filter(a => a.status === "resolved");

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Compliance Alert AI</h1>
          <p className="text-gray-600 mt-2">AI-powered warnings for plant movement irregularities, tag mismatches, and failed tests</p>
        </div>
        <Button variant="outline">
          <Shield className="h-4 w-4 mr-2" />
          Run Compliance Scan
        </Button>
      </div>

      {/* Alert Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{activeAlerts.length}</div>
            <p className="text-xs text-red-600">Require immediate action</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Under Review</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{investigatingAlerts.length}</div>
            <p className="text-xs text-yellow-600">Being investigated</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{resolvedAlerts.length}</div>
            <p className="text-xs text-green-600">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">94%</div>
            <p className="text-xs text-blue-600">Overall compliance health</p>
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts */}
      {activeAlerts.filter(a => a.severity === "high").length > 0 && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">🚨 Critical Compliance Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeAlerts.filter(a => a.severity === "high").map((alert) => {
              const Icon = getTypeIcon(alert.type);
              return (
                <Alert key={alert.id} className="border-red-200 bg-red-50">
                  <Icon className="h-4 w-4 text-red-600" />
                  <AlertDescription className="ml-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-red-800">{alert.title}</div>
                        <div className="text-sm text-red-700 mt-1">{alert.description}</div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge className="bg-red-100 text-red-800">
                            {alert.provider.toUpperCase()}
                          </Badge>
                          <Badge className="bg-gray-100 text-gray-800">
                            {alert.confidence}% confidence
                          </Badge>
                        </div>
                        <div className="mt-2">
                          <span className="text-xs font-medium">Regulatory Risk: </span>
                          <span className={`text-xs ${getRiskColor(alert.regulatoryRisk)}`}>
                            {alert.regulatoryRisk}
                          </span>
                        </div>
                      </div>
                      <Button size="sm" className="ml-4">
                        Address Now
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Detailed Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance Alert Analysis</CardTitle>
          <CardDescription>AI-powered compliance monitoring and violation prevention</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All Alerts</TabsTrigger>
              <TabsTrigger value="metrc">Metrc</TabsTrigger>
              <TabsTrigger value="biotrack">BioTrack</TabsTrigger>
              <TabsTrigger value="testing">Testing</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4">
              <div className="space-y-4">
                {complianceAlerts.map((alert) => {
                  const Icon = getTypeIcon(alert.type);
                  return (
                    <Card key={alert.id} className={`border ${alert.severity === 'high' ? 'border-red-200' : alert.severity === 'medium' ? 'border-yellow-200' : 'border-gray-200'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <Icon className="h-5 w-5 mt-1 text-gray-600" />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-semibold">{alert.title}</h3>
                                <Badge className={getSeverityColor(alert.severity)}>
                                  {alert.severity}
                                </Badge>
                                <Badge className={getStatusColor(alert.status)}>
                                  {alert.status}
                                </Badge>
                                {alert.autoResolvable && (
                                  <Badge className="bg-blue-100 text-blue-800">
                                    Auto-resolvable
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                                <div>
                                  <h4 className="font-medium text-sm mb-2">Affected Items:</h4>
                                  <div className="flex flex-wrap gap-1">
                                    {alert.affectedItems.map((item, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs">
                                        {item}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium text-sm mb-2">Regulatory Risk:</h4>
                                  <p className={`text-xs ${getRiskColor(alert.regulatoryRisk)}`}>
                                    {alert.regulatoryRisk}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium text-sm mb-2">AI Recommendations:</h4>
                                <ul className="text-xs text-gray-600 space-y-1">
                                  {alert.recommendations.map((rec, idx) => (
                                    <li key={idx} className="flex items-center space-x-1">
                                      <div className="w-1 h-1 bg-cannabis-500 rounded-full"></div>
                                      <span>{rec}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right text-xs text-gray-500 ml-4">
                            <div>{new Date(alert.timestamp).toLocaleDateString()}</div>
                            <div>{new Date(alert.timestamp).toLocaleTimeString()}</div>
                            <div className="mt-1 font-medium">{alert.confidence}% confidence</div>
                            <div className="mt-2">
                              <Badge className="bg-purple-100 text-purple-800 text-xs">
                                {alert.provider.toUpperCase()}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="metrc" className="mt-4">
              <div className="space-y-4">
                {complianceAlerts.filter(a => a.provider === "metrc").map((alert) => {
                  const Icon = getTypeIcon(alert.type);
                  return (
                    <Card key={alert.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Icon className="h-5 w-5 text-green-600" />
                          <h3 className="font-semibold">{alert.title}</h3>
                          <Badge className={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                        <div className="text-xs text-gray-500">
                          Metrc Integration • {alert.affectedItems.length} items affected
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="biotrack" className="mt-4">
              <div className="space-y-4">
                {complianceAlerts.filter(a => a.provider === "biotrack").map((alert) => {
                  const Icon = getTypeIcon(alert.type);
                  return (
                    <Card key={alert.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Icon className="h-5 w-5 text-blue-600" />
                          <h3 className="font-semibold">{alert.title}</h3>
                          <Badge className={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                        <div className="text-xs text-gray-500">
                          BioTrack Integration • {alert.affectedItems.length} items affected
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="testing" className="mt-4">
              <div className="space-y-4">
                {complianceAlerts.filter(a => a.type.includes("test")).map((alert) => {
                  const Icon = getTypeIcon(alert.type);
                  return (
                    <Card key={alert.id} className="border-red-200">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Icon className="h-5 w-5 text-red-600" />
                          <h3 className="font-semibold text-red-800">{alert.title}</h3>
                          <Badge className="bg-red-100 text-red-800">{alert.severity}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                        <div className="bg-red-50 p-3 rounded-lg">
                          <h4 className="font-medium text-sm text-red-800 mb-2">Preventive Actions Required:</h4>
                          <ul className="text-xs text-red-700 space-y-1">
                            {alert.recommendations.map((rec, idx) => (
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
          </Tabs>
        </CardContent>
      </Card>

      {/* Compliance Performance */}
      <Card>
        <CardHeader>
          <CardTitle>AI Performance Metrics</CardTitle>
          <CardDescription>Compliance monitoring accuracy and prevention statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">96%</div>
              <div className="text-sm text-gray-600">Detection Accuracy</div>
              <div className="text-xs text-gray-500">Compliance violations</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">18hrs</div>
              <div className="text-sm text-gray-600">Early Warning</div>
              <div className="text-xs text-gray-500">Before violations occur</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">89%</div>
              <div className="text-sm text-gray-600">Prevention Rate</div>
              <div className="text-xs text-gray-500">Violations avoided</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">1.2hrs</div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
              <div className="text-xs text-gray-500">Alert to resolution</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}