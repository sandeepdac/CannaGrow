import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Activity, Ruler, Heart, AlertTriangle, CheckCircle, Plus, Camera, TrendingUp } from "lucide-react";

export default function PlantHealth() {
  const [selectedGrow, setSelectedGrow] = useState("all");
  const [timeRange, setTimeRange] = useState("30days");

  const { data: summary } = useQuery({
    queryKey: ["/api/dashboard/summary"],
  });

  const { data: allObservations = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/plant-observations/all"],
    queryFn: async () => {
      // Since we don't have a specific endpoint, we'll get data for each grow
      if (!summary?.activeGrows) return [];
      
      const observations = [];
      for (const grow of summary.activeGrows) {
        const response = await fetch(`/api/plant-observations/${grow.id}`);
        if (response.ok) {
          const growObservations = await response.json();
          observations.push(...growObservations.map((obs: any) => ({ ...obs, growName: grow.name, room: grow.room })));
        }
      }
      return observations;
    },
    enabled: !!summary?.activeGrows
  });

  const getHealthStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'fair':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'poor':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getHealthIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'excellent':
      case 'good':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'fair':
      case 'poor':
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  // Calculate health analytics
  const calculateHealthAnalytics = () => {
    if (!allObservations.length) return null;

    const healthDistribution = allObservations.reduce((acc: any, obs) => {
      const status = obs.healthStatus || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const avgHeight = allObservations.reduce((sum, obs) => sum + parseFloat(obs.height || "0"), 0) / allObservations.length;

    const growthTrends = allObservations
      .sort((a, b) => new Date(a.observationDate).getTime() - new Date(b.observationDate).getTime())
      .map(obs => ({
        date: new Date(obs.observationDate).toLocaleDateString(),
        height: parseFloat(obs.height || "0"),
        growName: obs.growName,
        healthStatus: obs.healthStatus
      }));

    const issueCount = allObservations.filter(obs => 
      obs.notes?.toLowerCase().includes('pest') || 
      obs.notes?.toLowerCase().includes('disease') ||
      obs.notes?.toLowerCase().includes('stress') ||
      obs.notes?.toLowerCase().includes('burn')
    ).length;

    return {
      totalObservations: allObservations.length,
      healthDistribution: Object.entries(healthDistribution).map(([status, count]) => ({
        status,
        count,
        percentage: ((count as number / allObservations.length) * 100).toFixed(1)
      })),
      avgHeight: avgHeight.toFixed(1),
      issueCount,
      issuePercentage: ((issueCount / allObservations.length) * 100).toFixed(1),
      growthTrends
    };
  };

  const analytics = calculateHealthAnalytics();

  // Filter observations by selected grow
  const filteredObservations = selectedGrow === "all" 
    ? allObservations 
    : allObservations.filter(obs => obs.growName === selectedGrow);

  const grows = summary?.activeGrows || [];

  if (isLoading) {
    return (
      <>
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Plant Health</h1>
            <p className="text-sm text-gray-600">Monitor plant health and growth progression</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Plant Health</h1>
            <p className="text-sm text-gray-600">Monitor plant health and growth progression</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={selectedGrow} onValueChange={setSelectedGrow}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Grows</SelectItem>
                {grows.map((grow: any) => (
                  <SelectItem key={grow.id} value={grow.name}>{grow.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">7 Days</SelectItem>
                <SelectItem value="30days">30 Days</SelectItem>
                <SelectItem value="90days">90 Days</SelectItem>
              </SelectContent>
            </Select>
            <Button className="cannabis-gradient text-white">
              <Plus className="w-4 h-4 mr-2" />
              Log Observation
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Health Overview Metrics */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Activity className="h-8 w-8 text-cannabis-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Total Observations</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.totalObservations}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Ruler className="h-8 w-8 text-blue-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Avg Height</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.avgHeight}"</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Heart className="h-8 w-8 text-green-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Health Score</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {(100 - parseFloat(analytics.issuePercentage)).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <AlertTriangle className="h-8 w-8 text-yellow-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Issues Detected</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.issueCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Growth Trends and Health Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Growth Trends Chart */}
          <Card className="shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">Growth Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics?.growthTrends?.slice(-20) || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="height" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      name="Height (inches)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Health Status Distribution */}
          <Card className="shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">Health Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.healthDistribution || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#10B981" name="Observations" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Observations */}
        <Card className="shadow-sm border border-gray-200">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-medium text-gray-900">Recent Observations</CardTitle>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Camera className="w-4 h-4 mr-2" />
                  Upload Photos
                </Button>
                <Button variant="outline" size="sm">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Growth Report
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grow / Room
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Health Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Height
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredObservations.slice(0, 10).map((observation) => (
                    <tr key={observation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(observation.observationDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(observation.observationDate).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{observation.growName}</div>
                        <div className="text-xs text-gray-500">{observation.room}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getHealthIcon(observation.healthStatus)}
                          <Badge className={`ml-2 ${getHealthStatusColor(observation.healthStatus)}`}>
                            {observation.healthStatus}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{observation.height}"</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {observation.notes}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
