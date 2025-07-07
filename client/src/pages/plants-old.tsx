import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, Download, Filter, Search, Plus, Upload, Wifi } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { PlantObservationForm, PlantEntryForm } from "@/components/forms";
import { ImportDialog } from "@/components/import";
import { useQuery } from "@tanstack/react-query";

// Plant data structure
interface PlantData {
  id: number;
  plantId: string;
  plantType: string;
  strain: string;
  facility: string;
  room: string;
  plantedDate: string;
  harvestDate: string;
  gramsPerPlant: number;
  yield: number;
  quality: string;
  qualityScore: number;
  status: "Active" | "Harvested" | "Vegetative" | "Flowering";
  healthStatus: "Excellent" | "Good" | "Fair" | "Poor";
}

// Mock plant data
const mockPlantData: PlantData[] = [
  {
    id: 1,
    plantId: "PLT-001",
    plantType: "Cannabis Indica",
    strain: "Purple Haze",
    facility: "Facility A",
    room: "Flower Room 1",
    plantedDate: "2024-03-15",
    harvestDate: "2024-06-20",
    gramsPerPlant: 85.2,
    yield: 342.8,
    quality: "Premium",
    qualityScore: 9.2,
    status: "Harvested",
    healthStatus: "Excellent"
  },
  {
    id: 2,
    plantId: "PLT-002",
    plantType: "Cannabis Sativa",
    strain: "Blue Dream",
    facility: "Facility A",
    room: "Flower Room 2",
    plantedDate: "2024-04-01",
    harvestDate: "2024-07-05",
    gramsPerPlant: 92.7,
    yield: 370.8,
    quality: "Premium",
    qualityScore: 9.5,
    status: "Harvested",
    healthStatus: "Excellent"
  },
  {
    id: 3,
    plantId: "PLT-003",
    plantType: "Cannabis Hybrid",
    strain: "OG Kush",
    facility: "Facility B",
    room: "Veg Room 1",
    plantedDate: "2024-05-10",
    harvestDate: "",
    gramsPerPlant: 0,
    yield: 0,
    quality: "TBD",
    qualityScore: 0,
    status: "Vegetative",
    healthStatus: "Good"
  },
  {
    id: 4,
    plantId: "PLT-004",
    plantType: "Cannabis Indica",
    strain: "Wedding Cake",
    facility: "Facility A",
    room: "Flower Room 1",
    plantedDate: "2024-04-20",
    harvestDate: "2024-07-25",
    gramsPerPlant: 78.5,
    yield: 314.0,
    quality: "Standard",
    qualityScore: 8.1,
    status: "Harvested",
    healthStatus: "Good"
  },
  {
    id: 5,
    plantId: "PLT-005",
    plantType: "Cannabis Sativa",
    strain: "Jack Herer",
    facility: "Facility B",
    room: "Flower Room 3",
    plantedDate: "2024-05-01",
    harvestDate: "",
    gramsPerPlant: 0,
    yield: 0,
    quality: "TBD",
    qualityScore: 0,
    status: "Flowering",
    healthStatus: "Excellent"
  },
  {
    id: 6,
    plantId: "PLT-006",
    plantType: "Cannabis Hybrid",
    strain: "Gelato",
    facility: "Facility A",
    room: "Flower Room 2",
    plantedDate: "2024-03-30",
    harvestDate: "2024-06-30",
    gramsPerPlant: 88.9,
    yield: 355.6,
    quality: "Premium",
    qualityScore: 9.0,
    status: "Harvested",
    healthStatus: "Excellent"
  }
];

export default function Plants() {
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [selectedPlantType, setSelectedPlantType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Get unique values for filters
  const facilities = [...new Set(mockPlantData.map(p => p.facility))];
  const plantTypes = [...new Set(mockPlantData.map(p => p.plantType))];
  const statuses = [...new Set(mockPlantData.map(p => p.status))];

  // Filter data based on criteria
  const filteredData = mockPlantData.filter(plant => {
    const matchesSearch = searchTerm === "" || 
      plant.plantId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.strain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.room.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFacility = selectedFacility === "all" || plant.facility === selectedFacility;
    const matchesPlantType = selectedPlantType === "all" || plant.plantType === selectedPlantType;
    const matchesStatus = selectedStatus === "all" || plant.status === selectedStatus;
    
    const matchesDateRange = !fromDate || !toDate || 
      (new Date(plant.plantedDate) >= new Date(fromDate) && 
       new Date(plant.plantedDate) <= new Date(toDate));

    return matchesSearch && matchesFacility && matchesPlantType && matchesStatus && matchesDateRange;
  });

  // Calculate averages
  const harvestedPlants = filteredData.filter(p => p.status === "Harvested");
  const avgGramsPerPlant = harvestedPlants.length > 0 
    ? harvestedPlants.reduce((sum, p) => sum + p.gramsPerPlant, 0) / harvestedPlants.length 
    : 0;
  const avgYield = harvestedPlants.length > 0 
    ? harvestedPlants.reduce((sum, p) => sum + p.yield, 0) / harvestedPlants.length 
    : 0;
  const avgQuality = harvestedPlants.length > 0 
    ? harvestedPlants.reduce((sum, p) => sum + p.qualityScore, 0) / harvestedPlants.length 
    : 0;

  const getStatusBadge = (status: string) => {
    const colors = {
      "Active": "bg-green-100 text-green-700",
      "Harvested": "bg-blue-100 text-blue-700",
      "Vegetative": "bg-yellow-100 text-yellow-700",
      "Flowering": "bg-purple-100 text-purple-700"
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-700";
  };

  const getHealthBadge = (health: string) => {
    const colors = {
      "Excellent": "bg-green-100 text-green-700",
      "Good": "bg-blue-100 text-blue-700",
      "Fair": "bg-yellow-100 text-yellow-700",
      "Poor": "bg-red-100 text-red-700"
    };
    return colors[health as keyof typeof colors] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Plants</h1>
            <p className="text-gray-600 mt-1">Comprehensive plant tracking and analytics</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="bg-white">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <ImportDialog
              importType="plant-entries"
              trigger={
                <Button variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                  <Upload className="w-4 h-4 mr-2" />
                  Import Plants
                </Button>
              }
            />
            <ImportDialog
              importType="plant-observations"
              trigger={
                <Button variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50">
                  <Upload className="w-4 h-4 mr-2" />
                  Import Observations
                </Button>
              }
            />
            <Button 
              variant="outline" 
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
              onClick={() => window.location.href = '/iot-integration'}
            >
              <Wifi className="w-4 h-4 mr-2" />
              IoT Sensors
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Plant
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <PlantEntryForm />
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Observation
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <PlantObservationForm />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="shadow-sm border border-gray-200">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-gray-900">{filteredData.length}</div>
              <div className="text-sm text-gray-600">Total Plants</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border border-gray-200">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-emerald-600">{avgGramsPerPlant.toFixed(1)}g</div>
              <div className="text-sm text-gray-600">Avg g/plant</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border border-gray-200">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-blue-600">{avgYield.toFixed(1)}g</div>
              <div className="text-sm text-gray-600">Avg Yield</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border border-gray-200">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-purple-600">{avgQuality.toFixed(1)}/10</div>
              <div className="text-sm text-gray-600">Avg Quality</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="shadow-sm border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center text-lg font-medium text-gray-900">
              <Filter className="w-5 h-5 mr-2" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* Search */}
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Plant ID, strain..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* From Date */}
              <div className="space-y-2">
                <Label htmlFor="fromDate">From Date</Label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="fromDate"
                    type="date"
                    className="pl-9"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
              </div>

              {/* To Date */}
              <div className="space-y-2">
                <Label htmlFor="toDate">To Date</Label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="toDate"
                    type="date"
                    className="pl-9"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Facility Filter */}
              <div className="space-y-2">
                <Label>Select Facility</Label>
                <Select value={selectedFacility} onValueChange={setSelectedFacility}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Facilities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Facilities</SelectItem>
                    {facilities.map(facility => (
                      <SelectItem key={facility} value={facility}>{facility}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Plant Type Filter */}
              <div className="space-y-2">
                <Label>Plant Type</Label>
                <Select value={selectedPlantType} onValueChange={setSelectedPlantType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {plantTypes.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {statuses.map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="shadow-sm border border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-900">
              Plant Data Report ({filteredData.length} plants)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plant ID</TableHead>
                    <TableHead>Plant Type</TableHead>
                    <TableHead>Strain</TableHead>
                    <TableHead>Facility</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Planted Date</TableHead>
                    <TableHead>Harvest Date</TableHead>
                    <TableHead>g/plant</TableHead>
                    <TableHead>Yield (g)</TableHead>
                    <TableHead>Quality</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Health</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((plant) => (
                    <TableRow key={plant.id}>
                      <TableCell className="font-medium">{plant.plantId}</TableCell>
                      <TableCell>{plant.plantType}</TableCell>
                      <TableCell>{plant.strain}</TableCell>
                      <TableCell>{plant.facility}</TableCell>
                      <TableCell>{plant.room}</TableCell>
                      <TableCell>{new Date(plant.plantedDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {plant.harvestDate ? new Date(plant.harvestDate).toLocaleDateString() : "-"}
                      </TableCell>
                      <TableCell>
                        {plant.gramsPerPlant > 0 ? `${plant.gramsPerPlant.toFixed(1)}g` : "-"}
                      </TableCell>
                      <TableCell>
                        {plant.yield > 0 ? `${plant.yield.toFixed(1)}g` : "-"}
                      </TableCell>
                      <TableCell>
                        {plant.qualityScore > 0 ? (
                          <div className="flex items-center space-x-2">
                            <span>{plant.quality}</span>
                            <span className="text-sm text-gray-500">({plant.qualityScore.toFixed(1)})</span>
                          </div>
                        ) : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(plant.status)}>
                          {plant.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getHealthBadge(plant.healthStatus)}>
                          {plant.healthStatus}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}