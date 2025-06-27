import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Calendar, TrendingUp, Leaf, Scale, Award, Plus, Download } from "lucide-react";

export default function HarvestLogs() {
  const [timeRange, setTimeRange] = useState("6months");
  const [sortBy, setSortBy] = useState("harvestDate");

  const { data: harvests = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/harvests"],
  });

  const getQualityColor = (quality: string) => {
    switch (quality?.toLowerCase()) {
      case 'premium':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'good':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'fair':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'poor':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Calculate harvest analytics
  const calculateAnalytics = () => {
    if (!harvests.length) return null;

    const totalDryWeight = harvests.reduce((sum, h) => sum + parseFloat(h.dryWeight || "0"), 0);
    const avgThc = harvests.reduce((sum, h) => sum + parseFloat(h.thcContent || "0"), 0) / harvests.length;
    const avgCbd = harvests.reduce((sum, h) => sum + parseFloat(h.cbdContent || "0"), 0) / harvests.length;
    const totalWastage = harvests.reduce((sum, h) => sum + parseFloat(h.wastage || "0"), 0);

    const qualityDistribution = harvests.reduce((acc: any, h) => {
      const quality = h.quality || 'Unknown';
      acc[quality] = (acc[quality] || 0) + 1;
      return acc;
    }, {});

    const monthlyData = harvests.reduce((acc: any, h) => {
      const month = new Date(h.harvestDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!acc[month]) {
        acc[month] = { month, weight: 0, count: 0 };
      }
      acc[month].weight += parseFloat(h.dryWeight || "0");
      acc[month].count += 1;
      return acc;
    }, {});

    return {
      totalDryWeight: totalDryWeight.toFixed(2),
      avgThc: avgThc.toFixed(1),
      avgCbd: avgCbd.toFixed(1),
      totalWastage: totalWastage.toFixed(2),
      wastagePercentage: ((totalWastage / (totalDryWeight + totalWastage)) * 100).toFixed(1),
      qualityDistribution: Object.entries(qualityDistribution).map(([quality, count]) => ({
        quality,
        count,
        percentage: ((count as number / harvests.length) * 100).toFixed(1)
      })),
      monthlyData: Object.values(monthlyData)
    };
  };

  const analytics = calculateAnalytics();

  const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#6B7280'];

  if (isLoading) {
    return (
      <>
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Harvest Logs</h1>
            <p className="text-sm text-gray-600">Track and analyze harvest performance</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Harvest Logs</h1>
            <p className="text-sm text-gray-600">Track and analyze harvest performance</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3months">3 Months</SelectItem>
                <SelectItem value="6months">6 Months</SelectItem>
                <SelectItem value="1year">1 Year</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button className="cannabis-gradient text-white">
              <Plus className="w-4 h-4 mr-2" />
              Log Harvest
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Scale className="h-8 w-8 text-cannabis-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Total Yield</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.totalDryWeight} lbs</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Leaf className="h-8 w-8 text-green-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Avg THC</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.avgThc}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Award className="h-8 w-8 text-yellow-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Avg CBD</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.avgCbd}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-blue-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Harvests</p>
                    <p className="text-2xl font-bold text-gray-900">{harvests.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-red-600 font-bold text-sm">W</span>
                  </div>
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Wastage</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.wastagePercentage}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Harvest Trends */}
          <Card className="shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">Monthly Harvest Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.monthlyData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="weight" fill="#10B981" name="Dry Weight (lbs)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Quality Distribution */}
          <Card className="shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">Quality Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.qualityDistribution || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      label={({ quality, percentage }) => `${quality} (${percentage}%)`}
                    >
                      {analytics?.qualityDistribution?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Harvest Records Table */}
        <Card className="shadow-sm border border-gray-200">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-medium text-gray-900">Recent Harvests</CardTitle>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="harvestDate">Date</SelectItem>
                  <SelectItem value="dryWeight">Yield</SelectItem>
                  <SelectItem value="thcContent">THC Content</SelectItem>
                  <SelectItem value="quality">Quality</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Strain
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Harvest Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dry Weight
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quality
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      THC/CBD
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Wastage
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {harvests.map((harvest) => (
                    <tr key={harvest.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{harvest.strain}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {new Date(harvest.harvestDate).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{harvest.dryWeight} lbs</div>
                        <div className="text-xs text-gray-500">from {harvest.wetWeight} lbs wet</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={getQualityColor(harvest.quality)}>
                          {harvest.quality}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          THC: {harvest.thcContent}%
                        </div>
                        <div className="text-sm text-gray-500">
                          CBD: {harvest.cbdContent}%
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{harvest.wastage} lbs</div>
                        <div className="text-xs text-gray-500">
                          {((parseFloat(harvest.wastage) / parseFloat(harvest.wetWeight)) * 100).toFixed(1)}%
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
