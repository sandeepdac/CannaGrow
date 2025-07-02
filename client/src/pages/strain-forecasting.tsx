import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Calendar, Target, TrendingUp, Leaf, Clock, Award } from "lucide-react";

export default function StrainForecasting() {
  const [selectedStrain, setSelectedStrain] = useState("purple-haze");
  const [selectedGrow, setSelectedGrow] = useState("grow-1");

  // Fetch available strains and grows
  const { data: grows = [] } = useQuery({
    queryKey: ['/api/grows'],
  });

  // Mock strain forecasting data - in a real app this would come from AI analysis
  const strainForecasts = {
    "purple-haze": {
      yieldPrediction: {
        estimated: 285,
        range: [260, 310],
        confidence: 87,
        harvestDate: "2025-08-15",
        daysRemaining: 44
      },
      thcPrediction: {
        estimated: 22.5,
        range: [21.2, 23.8],
        confidence: 82
      },
      cbdPrediction: {
        estimated: 0.8,
        range: [0.6, 1.0],
        confidence: 75
      },
      factors: [
        { name: "Environmental Conditions", impact: "positive", score: 85 },
        { name: "Nutrient Schedule", impact: "positive", score: 78 },
        { name: "Light Schedule", impact: "neutral", score: 70 },
        { name: "Strain Genetics", impact: "positive", score: 92 }
      ],
      recommendations: [
        "Maintain current temperature range (72-76°F) for optimal trichome development",
        "Consider slight nutrient reduction in final 2 weeks to improve terpene profile",
        "Monitor humidity closely - current levels are ideal for preventing mold",
        "Harvest window opens in 44 days based on current growth trajectory"
      ]
    },
    "amnesia-haze": {
      yieldPrediction: {
        estimated: 320,
        range: [295, 345],
        confidence: 91,
        harvestDate: "2025-08-22",
        daysRemaining: 51
      },
      thcPrediction: {
        estimated: 25.2,
        range: [24.1, 26.3],
        confidence: 88
      },
      cbdPrediction: {
        estimated: 0.4,
        range: [0.3, 0.5],
        confidence: 79
      },
      factors: [
        { name: "Environmental Conditions", impact: "positive", score: 92 },
        { name: "Nutrient Schedule", impact: "positive", score: 85 },
        { name: "Light Schedule", impact: "positive", score: 88 },
        { name: "Strain Genetics", impact: "positive", score: 95 }
      ],
      recommendations: [
        "Excellent growing conditions - maintain current protocols",
        "This strain is responding exceptionally well to current environment",
        "Consider increasing CO2 levels slightly to maximize yield potential",
        "Prepare for harvest in 7-8 weeks based on strain characteristics"
      ]
    }
  };

  const currentForecast = strainForecasts[selectedStrain as keyof typeof strainForecasts];

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "positive": return "bg-green-100 text-green-800";
      case "negative": return "bg-red-100 text-red-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Strain-Specific Forecasting</h1>
            <p className="text-lg text-gray-600">AI-powered predictions for yield, cannabinoid levels, and harvest timing</p>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={selectedGrow} onValueChange={setSelectedGrow}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select grow cycle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grow-1">Grow #1 - Veg Room A</SelectItem>
              <SelectItem value="grow-2">Grow #2 - Flower Room A</SelectItem>
              <SelectItem value="grow-3">Grow #3 - Flower Room B</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedStrain} onValueChange={setSelectedStrain}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select strain" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="purple-haze">Purple Haze</SelectItem>
              <SelectItem value="amnesia-haze">Amnesia Haze</SelectItem>
            </SelectContent>
          </Select>
          </div>
        </div>

        {/* Prediction Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="metric-card bg-gradient-to-br from-white to-green-50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700">Predicted Yield</CardTitle>
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
              <Target className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold text-gray-900">{currentForecast.yieldPrediction.estimated}g</div>
            <p className="text-sm text-gray-600">
              Range: {currentForecast.yieldPrediction.range[0]}-{currentForecast.yieldPrediction.range[1]}g
            </p>
            <div className="space-y-2">
              <Progress value={currentForecast.yieldPrediction.confidence} className="h-2 bg-gray-200" />
              <p className="text-xs font-medium text-gray-500">{currentForecast.yieldPrediction.confidence}% confidence</p>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card bg-gradient-to-br from-white to-purple-50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700">THC Level</CardTitle>
            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Leaf className="h-5 w-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold text-gray-900">{currentForecast.thcPrediction.estimated}%</div>
            <p className="text-sm text-gray-600">
              Range: {currentForecast.thcPrediction.range[0]}-{currentForecast.thcPrediction.range[1]}%
            </p>
            <div className="space-y-2">
              <Progress value={currentForecast.thcPrediction.confidence} className="h-2 bg-gray-200" />
              <p className="text-xs font-medium text-gray-500">{currentForecast.thcPrediction.confidence}% confidence</p>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card bg-gradient-to-br from-white to-blue-50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700">CBD Level</CardTitle>
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Award className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold text-gray-900">{currentForecast.cbdPrediction.estimated}%</div>
            <p className="text-sm text-gray-600">
              Range: {currentForecast.cbdPrediction.range[0]}-{currentForecast.cbdPrediction.range[1]}%
            </p>
            <div className="space-y-2">
              <Progress value={currentForecast.cbdPrediction.confidence} className="h-2 bg-gray-200" />
              <p className="text-xs font-medium text-gray-500">{currentForecast.cbdPrediction.confidence}% confidence</p>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card bg-gradient-to-br from-white to-orange-50 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700">Harvest Window</CardTitle>
            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold text-gray-900">{currentForecast.yieldPrediction.daysRemaining}</div>
            <p className="text-sm text-gray-600">days remaining</p>
            <div className="mt-3 p-3 bg-orange-50 rounded-lg border border-orange-100">
              <p className="text-sm font-semibold text-orange-800">{currentForecast.yieldPrediction.harvestDate}</p>
              <p className="text-xs text-orange-600">Estimated harvest date</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Factors */}
        <Card>
          <CardHeader>
            <CardTitle>Growth Factors Analysis</CardTitle>
            <CardDescription>Environmental and genetic factors affecting predictions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentForecast.factors.map((factor, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-medium">{factor.name}</div>
                  <Badge className={getImpactColor(factor.impact)}>
                    {factor.impact}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-sm text-muted-foreground">{factor.score}/100</div>
                  <Progress value={factor.score} className="w-16 h-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>AI Recommendations</CardTitle>
            <CardDescription>Actionable insights to optimize your harvest</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentForecast.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-cannabis-500 mt-0.5" />
                  <p className="text-sm text-gray-700">{recommendation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Historical Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Strain Performance History</CardTitle>
          <CardDescription>Historical data and prediction accuracy for this strain</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="yield">
            <TabsList>
              <TabsTrigger value="yield">Yield History</TabsTrigger>
              <TabsTrigger value="cannabinoids">Cannabinoid History</TabsTrigger>
              <TabsTrigger value="accuracy">Prediction Accuracy</TabsTrigger>
            </TabsList>
            
            <TabsContent value="yield" className="mt-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">275g</div>
                  <div className="text-sm text-gray-600">Previous Harvest</div>
                  <div className="text-xs text-green-600">+3.6% vs predicted</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">291g</div>
                  <div className="text-sm text-gray-600">Average Yield</div>
                  <div className="text-xs text-gray-500">Last 3 harvests</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">310g</div>
                  <div className="text-sm text-gray-600">Best Yield</div>
                  <div className="text-xs text-gray-500">March 2025</div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="cannabinoids" className="mt-4">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium">THC Levels</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Previous harvest</span>
                      <span>22.1%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Average (3 harvests)</span>
                      <span>21.8%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Peak level</span>
                      <span>23.4%</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">CBD Levels</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Previous harvest</span>
                      <span>0.7%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Average (3 harvests)</span>
                      <span>0.8%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Peak level</span>
                      <span>0.9%</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="accuracy" className="mt-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">87%</div>
                  <div className="text-sm text-gray-600">Yield Accuracy</div>
                  <div className="text-xs text-gray-500">±5% tolerance</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">82%</div>
                  <div className="text-sm text-gray-600">THC Accuracy</div>
                  <div className="text-xs text-gray-500">±1% tolerance</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">2.3</div>
                  <div className="text-sm text-gray-600">Avg Days Off</div>
                  <div className="text-xs text-gray-500">Harvest timing</div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}