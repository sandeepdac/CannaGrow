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

// Mock data based on Excel structure
const mockHarvestBatches = [
  {
    id: 1,
    batchNumber: "HB-2024-001",
    strain: "OG Kush",
    plantCount: 48,
    harvestDate: "2024-01-15",
    room: "Room A",
    section: "A1",
    wetWeight: 2450.50,
    dryWeight: 612.63,
    trimmedWeight: 551.37,
    usableWeight: 490.24,
    wasteWeight: 61.13,
    moistureContent: 11.2,
    quality: "Premium",
    thcContent: 22.8,
    cbdContent: 0.8,
    harvestTechnician: "John Smith",
    status: "completed"
  },
  {
    id: 2,
    batchNumber: "HB-2024-002", 
    strain: "Blue Dream",
    plantCount: 36,
    harvestDate: "2024-01-22",
    room: "Room B",
    section: "B2",
    wetWeight: 1890.25,
    dryWeight: 472.56,
    trimmedWeight: 425.30,
    usableWeight: 382.77,
    wasteWeight: 42.53,
    moistureContent: 10.8,
    quality: "Good",
    thcContent: 20.4,
    cbdContent: 1.2,
    harvestTechnician: "Sarah Johnson",
    status: "completed"
  },
  {
    id: 3,
    batchNumber: "HB-2024-003",
    strain: "White Widow",
    plantCount: 60,
    harvestDate: "2024-02-01",
    room: "Room C",
    section: "C1",
    wetWeight: 3120.75,
    dryWeight: 780.19,
    trimmedWeight: 702.17,
    usableWeight: 631.95,
    wasteWeight: 70.22,
    moistureContent: 12.1,
    quality: "Premium", 
    thcContent: 24.2,
    cbdContent: 0.6,
    harvestTechnician: "Mike Davis",
    status: "active"
  }
];

const mockPlantData = [
  {
    id: 1,
    batchId: 1,
    plantId: "P-001",
    plantPosition: "A1-01",
    wetWeight: 51.05,
    dryWeight: 12.76,
    trimmedWeight: 11.48,
    heightCm: 125.5,
    budDensity: "Dense",
    trichomeColor: "Cloudy",
    qualityGrade: "A+",
    defects: []
  },
  {
    id: 2,
    batchId: 1,
    plantId: "P-002", 
    plantPosition: "A1-02",
    wetWeight: 48.22,
    dryWeight: 12.06,
    trimmedWeight: 10.85,
    heightCm: 118.2,
    budDensity: "Medium",
    trichomeColor: "Cloudy",
    qualityGrade: "A",
    defects: ["Light burn"]
  },
  // Add more plants...
];

// Mock BPT data for charts
const mockBptData = [
  { batch: "HB-001", lowStress: 82, mediumStress: 45, highStress: 23 },
  { batch: "HB-002", lowStress: 76, mediumStress: 38, highStress: 18 },
  { batch: "HB-003", lowStress: 88, mediumStress: 52, highStress: 31 }
];

// Mock inputs data for line chart
const mockInputsData = [
  { week: "Week 1", nutrients: 45, water: 32, electricity: 28, labor: 38 },
  { week: "Week 2", nutrients: 52, water: 38, electricity: 31, labor: 42 },
  { week: "Week 3", nutrients: 48, water: 35, electricity: 29, labor: 36 },
  { week: "Week 4", nutrients: 58, water: 42, electricity: 34, labor: 45 },
  { week: "Week 5", nutrients: 55, water: 39, electricity: 32, labor: 41 },
  { week: "Week 6", nutrients: 62, water: 45, electricity: 36, labor: 48 }
];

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
                  {filteredBatches.reduce((sum: number, batch: any) => sum + batch.plantCount, 0)}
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
                  {(filteredBatches.reduce((sum: number, batch: any) => sum + batch.usableWeight, 0) / 1000).toFixed(1)}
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
                  {(filteredBatches.reduce((sum: number, batch: any) => sum + batch.thcContent, 0) / filteredBatches.length).toFixed(1)}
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
                      <TableCell>{batch.usableWeight.toFixed(1)}</TableCell>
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
                  {mockPlantData.map((plant) => (
                    <TableRow key={plant.id}>
                      <TableCell className="font-medium">{plant.plantId}</TableCell>
                      <TableCell>{plant.plantPosition}</TableCell>
                      <TableCell>{plant.wetWeight.toFixed(1)}</TableCell>
                      <TableCell>{plant.dryWeight.toFixed(1)}</TableCell>
                      <TableCell>{plant.trimmedWeight.toFixed(1)}</TableCell>
                      <TableCell>{plant.heightCm}</TableCell>
                      <TableCell>{plant.budDensity}</TableCell>
                      <TableCell>{plant.trichomeColor}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-500 text-white">
                          {plant.qualityGrade}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {plant.defects.length > 0 ? plant.defects.join(", ") : "None"}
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
                  <LineChart data={mockInputsData}>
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
                  <BarChart data={mockBptData}>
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