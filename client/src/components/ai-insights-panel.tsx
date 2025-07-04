import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle, Clock, Target, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface ActionStep {
  step: string;
  priority: number;
  timeframe: string;
  equipment?: string[];
}

interface ActionableInsight {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'environmental' | 'nutrition' | 'lighting' | 'pest' | 'harvest';
  priority: number;
  recommendations: string[];
  actionSteps: ActionStep[];
  expectedOutcome: string;
  riskLevel: 'minimal' | 'moderate' | 'high' | 'severe';
  confidence: number;
  dataPoints: number;
  module: string;
}

interface DashboardInsights {
  totalInsights: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  insights: ActionableInsight[];
}

export default function AIInsightsPanel() {
  const { data: insights, isLoading } = useQuery<DashboardInsights>({
    queryKey: ["/api/ai-insights/dashboard"],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'medium':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'environmental':
        return <Target className="h-4 w-4" />;
      case 'lighting':
        return <Zap className="h-4 w-4" />;
      default:
        return <Target className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-cannabis-600" />
            AI Insights & Alerts
          </CardTitle>
          <CardDescription>Loading intelligent recommendations...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!insights || insights.totalInsights === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            AI Insights & Alerts
          </CardTitle>
          <CardDescription>All systems optimal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
            <p className="text-gray-600">No urgent issues detected. Your cultivation is running smoothly!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-cannabis-600" />
            AI Insights & Alerts
          </div>
          <Badge variant="outline" className="bg-cannabis-50 text-cannabis-700">
            {insights.totalInsights} Active
          </Badge>
        </CardTitle>
        <CardDescription>
          Intelligent recommendations based on your cultivation data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{insights.criticalCount}</div>
            <div className="text-xs text-gray-500">Critical</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{insights.highCount}</div>
            <div className="text-xs text-gray-500">High</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{insights.mediumCount}</div>
            <div className="text-xs text-gray-500">Medium</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{insights.lowCount}</div>
            <div className="text-xs text-gray-500">Low</div>
          </div>
        </div>

        <Separator />

        {/* Top Insights */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Priority Actions</h4>
          {insights.insights.slice(0, 3).map((insight, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${getSeverityColor(insight.severity)}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getSeverityIcon(insight.severity)}
                  <h5 className="font-medium">{insight.title}</h5>
                </div>
                <div className="flex items-center gap-2">
                  {getCategoryIcon(insight.category)}
                  <Badge variant="outline" className="text-xs">
                    {insight.module}
                  </Badge>
                </div>
              </div>
              
              <p className="text-sm mb-3 opacity-90">{insight.description}</p>
              
              {/* Top Recommendation */}
              {insight.recommendations.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium mb-1">Recommended Action:</p>
                  <p className="text-xs opacity-75">{insight.recommendations[0]}</p>
                </div>
              )}

              {/* Action Steps */}
              {insight.actionSteps.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium mb-1">Next Step:</p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="opacity-75">{insight.actionSteps[0].step}</span>
                    <Badge variant="outline" className="text-xs">
                      {insight.actionSteps[0].timeframe}
                    </Badge>
                  </div>
                </div>
              )}

              {/* Confidence */}
              <div className="flex items-center justify-between text-xs">
                <span className="opacity-75">
                  Confidence: {Math.round(insight.confidence * 100)}%
                </span>
                <span className="opacity-75">
                  Priority: {insight.priority}/10
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        {insights.totalInsights > 3 && (
          <div className="pt-2">
            <Button variant="outline" className="w-full text-cannabis-700 border-cannabis-200">
              View All {insights.totalInsights} Insights
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}