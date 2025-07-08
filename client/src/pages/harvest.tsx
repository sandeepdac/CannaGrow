import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { 
  Leaf, 
  TrendingUp, 
  Scale, 
  Thermometer,
  Calendar,
  Filter,
  Download,
  Plus,
  Upload,
  Wifi
} from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { HarvestBatchForm } from "@/components/forms";
import { ImportDialog } from "@/components/import";

// All harvest data now comes from database - no mock data

export default function Harvest() {
  const [selectedBatches, setSelectedBatches] = useState<number[]>([]);
  const [selectedStrains, setSelectedStrains] = useState<string[]>([]);
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch real harvest batches from database
  const { data: harvestBatches = [], isLoading: batchesLoading } = useQuery({
    queryKey: ["/api/harvest-batches"],
  });

  const { data: facilityRooms = [] } = useQuery({
    queryKey: ["/api/facility/rooms"],
  });

  const { data: facilityStrains = [] } = useQuery({
    queryKey: ["/api/facility/strains"],
  });

  // Use real data instead of mock data
  const typedHarvestBatches = harvestBatches;

  const filteredBatches = typedHarvestBatches.filter((batch: any) => {
    const strainMatch = selectedStrains.length === 0 || selectedStrains[0] === "all" || selectedStrains.includes(batch.strain);
    const roomMatch = selectedRooms.length === 0 || selectedRooms[0] === "all" || selectedRooms.includes(batch.room);
    return strainMatch && roomMatch;
  });

  // Use facility data for consistent room/strain options, fall back to batch data
  const uniqueStrains = facilityStrains.length > 0 ? facilityStrains : [...new Set(typedHarvestBatches.map((b: any) => b.strain))];
  const uniqueRooms = facilityRooms.length > 0 ? facilityRooms : [...new Set(typedHarvestBatches.map((b: any) => b.room))];

  const handleBatchSelection = (batchId: number, checked: boolean) => {
    if (checked) {
      setSelectedBatches([...selectedBatches, batchId]);
    } else {
      setSelectedBatches(selectedBatches.filter(id => id !== batchId));
    }
  };

  const getQualityBadgeColor = (quality: string) => {
    switch (quality) {
      case "Premium": return "bg-green-500";
      case "Good": return "bg-blue-500"; 
      case "Fair": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500";
      case "active": return "bg-blue-500";
      case "archived": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  if (batchesLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            Harvest Management
          </h1>
          <p className="text-gray-600 mt-2">
            Track harvest batches, analyze plant performance, and monitor cultivation inputs
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <ImportDialog
            importType="harvest-batches"
            trigger={
              <Button variant="outline" size="sm" className="border-green-600 text-green-600 hover:bg-green-50">
                <Upload className="h-4 w-4 mr-2" />
                Import Data
              </Button>
            }
          />
          <Button 
            variant="outline" 
            size="sm"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
            onClick={() => window.location.href = '/iot-integration'}
          >
            <Wifi className="h-4 w-4 mr-2" />
            IoT Sensors
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                <Plus className="h-4 w-4 mr-2" />
                New Batch
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <HarvestBatchForm />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-green-600" />
            <CardTitle>Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <div className="min-w-[200px]">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Strain</label>
              <Select value={selectedStrains[0] || ""} onValueChange={(value) => 
                setSelectedStrains(value ? [value] : [])
              }>
                <SelectTrigger>
                  <SelectValue placeholder="All strains" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All strains</SelectItem>
                  {uniqueStrains.map(strain => (
                    <SelectItem key={strain} value={strain}>{strain}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="min-w-[200px]">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Room</label>
              <Select value={selectedRooms[0] || ""} onValueChange={(value) => 
                setSelectedRooms(value ? [value] : [])
              }>
                <SelectTrigger>
                  <SelectValue placeholder="All rooms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All rooms</SelectItem>
                  {uniqueRooms.map(room => (
                    <SelectItem key={room} value={room}>{room}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Batches</p>
                <p className="text-2xl font-bold text-green-600">{filteredBatches.length}</p>
              </div>
              <Leaf className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Plants</p>
                <p className="text-2xl font-bold text-blue-600">
                  {filteredBatches.reduce((sum: number, batch: any) => sum + (parseInt(batch.plantCount) || 0), 0)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Yield (kg)</p>
                <p className="text-2xl font-bold text-purple-600">
                  {(filteredBatches.reduce((sum: number, batch: any) => sum + (parseFloat(batch.usableWeight) || 0), 0) / 1000).toFixed(1)}
                </p>
              </div>
              <Scale className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg THC %</p>
                <p className="text-2xl font-bold text-orange-600">
                  {filteredBatches.length > 0 ? 
                    (filteredBatches.reduce((sum: number, batch: any) => sum + (parseFloat(batch.thcContent) || 0), 0) / filteredBatches.length).toFixed(1)
                    : "0.0"}
                </p>
              </div>
              <Thermometer className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Batch Overview</TabsTrigger>
          <TabsTrigger value="plants">Plant Report</TabsTrigger>
          <TabsTrigger value="inputs">Inputs Chart</TabsTrigger>
          <TabsTrigger value="bpt">BPT Analysis</TabsTrigger>
        </TabsList>

        {/* Batch Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Harvest Batches</CardTitle>
              <CardDescription>
                Overview of all harvest batches with key metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Select</TableHead>
                    <TableHead>Batch #</TableHead>
                    <TableHead>Strain</TableHead>
                    <TableHead>Plants</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Harvest Date</TableHead>
                    <TableHead>Usable Weight (g)</TableHead>
                    <TableHead>THC %</TableHead>
                    <TableHead>Quality</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBatches.map((batch: any) => (
                    <TableRow key={batch.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedBatches.includes(batch.id)}
                          onCheckedChange={(checked) => 
                            handleBatchSelection(batch.id, checked as boolean)
                          }
                        />
                      </TableCell>
                      <TableCell className="font-medium">{batch.batchNumber}</TableCell>
                      <TableCell>{batch.strain}</TableCell>
                      <TableCell>{batch.plantCount}</TableCell>
                      <TableCell>{batch.room} - {batch.section}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          {new Date(batch.harvestDate).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>{parseFloat(batch.usableWeight || 0).toFixed(1)}</TableCell>
                      <TableCell>{batch.thcContent}%</TableCell>
                      <TableCell>
                        <Badge className={`${getQualityBadgeColor(batch.quality)} text-white`}>
                          {batch.quality}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusBadgeColor(batch.status)} text-white`}>
                          {batch.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Plant Report Tab */}
        <TabsContent value="plants" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Individual Plant Performance</CardTitle>
              <CardDescription>
                Detailed breakdown of individual plant metrics from selected batches
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plant ID</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Wet Weight (g)</TableHead>
                    <TableHead>Dry Weight (g)</TableHead>
                    <TableHead>Trimmed Weight (g)</TableHead>
                    <TableHead>Height (cm)</TableHead>
                    <TableHead>Bud Density</TableHead>
                    <TableHead>Trichome Color</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Defects</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Plant data will be fetched from database when individual plant tracking is implemented */}
                  {filteredBatches.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      No plant data available. Add harvest batches to view individual plant reports.
                    </div>
                  ) : filteredBatches.slice(0, 10).map((batch: any, index: number) => (
                    <TableRow key={batch.id || index}>
                      <TableCell className="font-medium">PLT-{batch.batchNumber || index + 1}</TableCell>
                      <TableCell>Individual plant tracking not yet implemented</TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell>
                        <Badge className="bg-gray-500 text-white">
                          N/A
                        </Badge>
                      </TableCell>
                      <TableCell>
                        Individual plant data will come from database
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inputs Chart Tab */}
        <TabsContent value="inputs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cultivation Inputs Over Time</CardTitle>
              <CardDescription>
                Track resource usage patterns across cultivation cycles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={filteredBatches.length === 0 ? [] : [
                    { week: "Week 1", nutrients: 0, water: 0, electricity: 0, labor: 0 },
                    { week: "Week 2", nutrients: 0, water: 0, electricity: 0, labor: 0 },
                    { week: "No Data", nutrients: 0, water: 0, electricity: 0, labor: 0 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="nutrients" 
                      stroke="#3B82F6" 
                      strokeWidth={3}
                      name="Nutrients"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="water" 
                      stroke="#10B981" 
                      strokeWidth={3}
                      name="Water"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="electricity" 
                      stroke="#F59E0B" 
                      strokeWidth={3}
                      name="Electricity"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="labor" 
                      stroke="#8B5CF6" 
                      strokeWidth={3}
                      name="Labor"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* BPT Analysis Tab */}
        <TabsContent value="bpt" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Base Point Temperature (BPT) Analysis</CardTitle>
              <CardDescription>
                Plant stress levels across different harvest batches
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredBatches.length === 0 ? [] : [
                    { batch: "No Data", lowStress: 0, mediumStress: 0, highStress: 0 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="batch" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="lowStress" 
                      fill="#10B981" 
                      name="Low Stress"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="mediumStress" 
                      fill="#3B82F6" 
                      name="Medium Stress"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="highStress" 
                      fill="#EF4444" 
                      name="High Stress"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}