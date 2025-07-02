import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Zap, Square, TrendingUp, ArrowUp, ArrowDown, Target, Calculator } from "lucide-react";

export default function CostYieldOptimizer() {
  const [selectedMetric, setSelectedMetric] = useState("grams-per-watt");
  const [selectedStrain, setSelectedStrain] = useState("purple-haze");

  // Fetch grows and costs data
  const { data: grows = [] } = useQuery({
    queryKey: ['/api/grows'],
  });

  const { data: costs = [] } = useQuery({
    queryKey: ['/api/cultivation-costs'],
  });

  // Mock optimization data - in real app this would come from AI analysis
  const optimizationData = {
    "grams-per-watt": {
      current: 1.2,
      potential: 1.8,
      improvement: 50,
      unit: "g/W",
      recommendations: [
        {
          category: "Lighting Schedule",
          current: "18/6 Veg, 12/12 Flower",
          suggested: "20/4 Veg, 11/13 Flower",
          impact: "+0.3 g/W",
          cost: "$0",
          confidence: 87
        },
        {
          category: "LED Upgrade",
          current: "HPS 600W",
          suggested: "Full Spectrum LED 480W",
          impact: "+0.2 g/W",
          cost: "$1,200",
          confidence: 92
        },
        {
          category: "Training Method",
          current: "LST only",
          suggested: "SCROG + LST",
          impact: "+0.1 g/W",
          cost: "$150",
          confidence: 79
        }
      ]
    },
    "revenue-per-sqft": {
      current: 285,
      potential: 420,
      improvement: 47,
      unit: "$/sq ft",
      recommendations: [
        {
          category: "Plant Density",
          current: "4 plants/sq ft",
          suggested: "6 plants/sq ft",
          impact: "+$85/sq ft",
          cost: "$200",
          confidence: 85
        },
        {
          category: "Strain Selection",
          current: "Purple Haze",
          suggested: "Wedding Cake",
          impact: "+$35/sq ft",
          cost: "$0",
          confidence: 78
        },
        {
          category: "Harvest Timing",
          current: "70 days flower",
          suggested: "65 days flower",
          impact: "+$15/sq ft",
          cost: "$0",
          confidence: 82
        }
      ]
    }
  };

  const currentData = optimizationData[selectedMetric as keyof typeof optimizationData];

  const strainPerformance = [
    { strain: "Purple Haze", gramsPerWatt: 1.2, revenuePerSqft: 285, costPerGram: 2.40 },
    { strain: "Amnesia Haze", gramsPerWatt: 1.4, revenuePerSqft: 320, costPerGram: 2.10 },
    { strain: "Wedding Cake", gramsPerWatt: 1.6, revenuePerSqft: 420, costPerGram: 1.85 },
    { strain: "Gorilla Glue", gramsPerWatt: 1.3, revenuePerSqft: 295, costPerGram: 2.25 },
    { strain: "Blue Dream", gramsPerWatt: 1.5, revenuePerSqft: 350, costPerGram: 2.00 }
  ];

  const getImpactIcon = (impact: string) => {
    if (impact.startsWith('+')) return <ArrowUp className="h-3 w-3 text-green-600" />;
    if (impact.startsWith('-')) return <ArrowDown className="h-3 w-3 text-red-600" />;
    return <Target className="h-3 w-3 text-blue-600" />;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return "bg-green-100 text-green-800";
    if (confidence >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cost vs Yield Optimizer</h1>
          <p className="text-gray-600 mt-2">AI-powered suggestions to maximize grams-per-watt and revenue-per-square-foot</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={selectedStrain} onValueChange={setSelectedStrain}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select strain" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="purple-haze">Purple Haze</SelectItem>
              <SelectItem value="amnesia-haze">Amnesia Haze</SelectItem>
              <SelectItem value="wedding-cake">Wedding Cake</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedMetric} onValueChange={setSelectedMetric}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select optimization target" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grams-per-watt">Grams per Watt</SelectItem>
              <SelectItem value="revenue-per-sqft">Revenue per Sq Ft</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Current vs Potential Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Performance</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentData.current}</div>
            <p className="text-xs text-muted-foreground">{currentData.unit}</p>
            <div className="mt-2 text-sm text-gray-600">
              {selectedMetric === "grams-per-watt" ? "Current lighting efficiency" : "Current space utilization"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Optimization Potential</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{currentData.potential}</div>
            <p className="text-xs text-muted-foreground">{currentData.unit}</p>
            <div className="mt-2 flex items-center">
              <ArrowUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-sm text-green-600">+{currentData.improvement}% improvement</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Implementation Status</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">35%</div>
            <p className="text-xs text-muted-foreground">recommendations applied</p>
            <div className="mt-2">
              <Progress value={35} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">2 of 3 changes implemented</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Optimization Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>AI Optimization Recommendations</CardTitle>
          <CardDescription>
            Prioritized suggestions to improve {selectedMetric === "grams-per-watt" ? "energy efficiency" : "space revenue"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentData.recommendations.map((rec, index) => (
              <Card key={index} className="border border-gray-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold">{rec.category}</h3>
                        <Badge className={getConfidenceColor(rec.confidence)}>
                          {rec.confidence}% confidence
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-gray-600 mb-1">Current:</div>
                          <div className="font-medium">{rec.current}</div>
                        </div>
                        <div>
                          <div className="text-gray-600 mb-1">Suggested:</div>
                          <div className="font-medium text-green-700">{rec.suggested}</div>
                        </div>
                        <div>
                          <div className="text-gray-600 mb-1">Expected Impact:</div>
                          <div className="flex items-center font-medium text-green-600">
                            {getImpactIcon(rec.impact)}
                            <span className="ml-1">{rec.impact}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-3 flex items-center justify-between">
                        <div className="text-sm">
                          <span className="text-gray-600">Implementation cost: </span>
                          <span className="font-medium">{rec.cost}</span>
                        </div>
                        <Button size="sm" variant="outline">
                          Implement
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Strain Performance Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Strain Performance Analysis</CardTitle>
          <CardDescription>Compare efficiency metrics across different strains</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="efficiency">
            <TabsList>
              <TabsTrigger value="efficiency">Energy Efficiency</TabsTrigger>
              <TabsTrigger value="revenue">Revenue Metrics</TabsTrigger>
              <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="efficiency" className="mt-4">
              <div className="space-y-3">
                <div className="text-sm text-gray-600 mb-4">Grams per Watt comparison across strains</div>
                {strainPerformance.map((strain, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium">{strain.strain}</div>
                      {strain.strain === "Wedding Cake" && (
                        <Badge className="bg-green-100 text-green-800">Best Efficiency</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-bold">{strain.gramsPerWatt} g/W</div>
                        <Progress value={(strain.gramsPerWatt / 1.6) * 100} className="w-20 h-2 mt-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="revenue" className="mt-4">
              <div className="space-y-3">
                <div className="text-sm text-gray-600 mb-4">Revenue per square foot comparison</div>
                {strainPerformance.map((strain, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium">{strain.strain}</div>
                      {strain.strain === "Wedding Cake" && (
                        <Badge className="bg-green-100 text-green-800">Highest Revenue</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-bold">${strain.revenuePerSqft}/sq ft</div>
                        <Progress value={(strain.revenuePerSqft / 420) * 100} className="w-20 h-2 mt-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="costs" className="mt-4">
              <div className="space-y-3">
                <div className="text-sm text-gray-600 mb-4">Cost per gram analysis</div>
                {strainPerformance.map((strain, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium">{strain.strain}</div>
                      {strain.strain === "Wedding Cake" && (
                        <Badge className="bg-green-100 text-green-800">Lowest Cost</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-bold">${strain.costPerGram}/g</div>
                        <Progress value={100 - (strain.costPerGram / 2.4) * 100} className="w-20 h-2 mt-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* ROI Calculator */}
      <Card>
        <CardHeader>
          <CardTitle>ROI Calculator</CardTitle>
          <CardDescription>Financial impact of implementing optimization recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold">Implementation Costs</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>LED Upgrade</span>
                  <span>$1,200</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>SCROG Equipment</span>
                  <span>$150</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Plant Density Changes</span>
                  <span>$200</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total Investment</span>
                  <span>$1,550</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Monthly Improvements</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Energy Savings</span>
                  <span>$180</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Increased Yield</span>
                  <span>$520</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Quality Premium</span>
                  <span>$150</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Monthly Benefit</span>
                  <span>$850</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Return Analysis</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Payback Period</span>
                  <span>1.8 months</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>12-Month ROI</span>
                  <span className="text-green-600">558%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Annual Profit Increase</span>
                  <span className="text-green-600">$8,650</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Net Present Value</span>
                  <span className="text-green-600">$7,100</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}