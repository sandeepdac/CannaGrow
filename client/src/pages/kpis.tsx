import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign, Leaf, Shield } from "lucide-react";

export default function KPIs() {
  const { data: complianceKPIs, isLoading: complianceLoading } = useQuery({
    queryKey: ["/api/kpis/compliance"],
  });

  const { data: cultivationKPIs, isLoading: cultivationLoading } = useQuery({
    queryKey: ["/api/kpis/cultivation"],
  });

  const { data: financialKPIs, isLoading: financialLoading } = useQuery({
    queryKey: ["/api/kpis/financial"],
  });

  if (complianceLoading || cultivationLoading || financialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading KPI Dashboard...</div>
      </div>
    );
  }

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">KPI Dashboard</h1>
        <div className="flex gap-2">
          <Badge variant="outline" className="border-green-500 text-green-700">
            Live Data
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="compliance" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="compliance" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Compliance
          </TabsTrigger>
          <TabsTrigger value="cultivation" className="flex items-center gap-2">
            <Leaf className="h-4 w-4" />
            Cultivation
          </TabsTrigger>
          <TabsTrigger value="financial" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Financial
          </TabsTrigger>
        </TabsList>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Metrc Tag Match Rate</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{complianceKPIs?.metrcMatchRate || 0}%</div>
                <Progress value={complianceKPIs?.metrcMatchRate || 0} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  Plant tags matched to logs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">COA Turnaround</CardTitle>
                <TrendingDown className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{complianceKPIs?.avgCoaTurnaroundDays || 0} days</div>
                <p className="text-xs text-green-600 mt-1">
                  Average lab turnaround time
                </p>
                <p className="text-xs text-muted-foreground">
                  Target: {"<"} 7 days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Regulatory Delays</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{complianceKPIs?.pendingRegulatorySubmissions || 0}</div>
                <p className="text-xs text-orange-600 mt-1">
                  Pending submissions
                </p>
                <p className="text-xs text-muted-foreground">
                  Batch release delays
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Compliance Events</CardTitle>
              <CardDescription>Latest regulatory and testing activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {complianceKPIs?.recentComplianceEvents?.slice(0, 5).map((event: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <p className="font-medium">{event.eventType.replace('_', ' ')}</p>
                      <p className="text-sm text-muted-foreground">{event.metrcTag || 'No tag'}</p>
                    </div>
                    <Badge variant={event.status === 'completed' ? 'default' : 'secondary'}>
                      {event.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cultivation" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Yield Efficiency</CardTitle>
                <Leaf className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cultivationKPIs?.avgGramsPerSqft || 0} g/ft²</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Average grams per square foot
                </p>
                <div className="mt-2">
                  <div className="text-sm">{cultivationKPIs?.avgGramsPerKwh || 0} g/kWh</div>
                  <p className="text-xs text-muted-foreground">Energy efficiency</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Processing Loss</CardTitle>
                <TrendingDown className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cultivationKPIs?.avgWetToDryLoss || 0}%</div>
                <p className="text-xs text-orange-600 mt-1">
                  Wet-to-dry weight loss
                </p>
                <p className="text-xs text-muted-foreground">
                  Target: {"<"} 75%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cycle Time</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cultivationKPIs?.avgDaysToHarvest || 0} days</div>
                <p className="text-xs text-green-600 mt-1">
                  Average harvest cycle
                </p>
                <div className="mt-2">
                  <div className="text-sm">{cultivationKPIs?.avgTrimmingEfficiency || 0} g/hr</div>
                  <p className="text-xs text-muted-foreground">Trimming efficiency</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Cultivation Efficiency Trends</CardTitle>
              <CardDescription>Performance metrics over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { metric: 'Grams/ft²', value: cultivationKPIs?.avgGramsPerSqft || 0, target: 50 },
                  { metric: 'Grams/kWh', value: cultivationKPIs?.avgGramsPerKwh || 0, target: 1.5 },
                  { metric: 'Cycle Days', value: cultivationKPIs?.avgDaysToHarvest || 0, target: 70 },
                  { metric: 'Trim g/hr', value: cultivationKPIs?.avgTrimmingEfficiency || 0, target: 25 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="metric" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" />
                  <Bar dataKey="target" fill="#e5e7eb" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cost per Gram</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${financialKPIs?.avgCostPerGram || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Average production cost
                </p>
                <p className="text-xs text-green-600">
                  Target: {"<"} $2.50/gram
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Gross Margin</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{financialKPIs?.avgGrossMargin || 0}%</div>
                <Progress value={financialKPIs?.avgGrossMargin || 0} className="mt-2" />
                <p className="text-xs text-green-600 mt-2">
                  Per batch profitability
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Costs</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${financialKPIs?.totalCultivationCosts?.toLocaleString() || 0}</div>
                <p className="text-xs text-orange-600 mt-1">
                  Total cultivation expenses
                </p>
                <p className="text-xs text-muted-foreground">
                  Current period
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Cost Breakdown</CardTitle>
                <CardDescription>Cultivation expenses by category</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={Object.entries(financialKPIs?.costBreakdown || {}).map(([name, value]) => ({ name, value }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {Object.entries(financialKPIs?.costBreakdown || {}).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [`$${value?.toLocaleString()}`, 'Amount']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cost by Strain</CardTitle>
                <CardDescription>Production costs per strain type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={Object.entries(financialKPIs?.costsByStrain || {}).map(([strain, cost]) => ({ strain, cost }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="strain" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => [`$${value?.toLocaleString()}`, 'Cost']} />
                    <Bar dataKey="cost" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Financial Activity</CardTitle>
              <CardDescription>Latest batch financials and cost entries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {financialKPIs?.recentBatchFinancials?.slice(0, 5).map((batch: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <p className="font-medium">Harvest #{batch.harvestId}</p>
                      <p className="text-sm text-muted-foreground">
                        Cost: ${parseFloat(batch.totalCost).toFixed(2)} | 
                        Margin: {parseFloat(batch.grossMargin || 0).toFixed(1)}%
                      </p>
                    </div>
                    <Badge variant={parseFloat(batch.grossMargin || 0) > 50 ? 'default' : 'secondary'}>
                      ${parseFloat(batch.costPerGram || 0).toFixed(2)}/g
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}