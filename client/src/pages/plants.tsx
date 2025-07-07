import { useState, useEffect } from "react";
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

export default function Plants() {
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [selectedPlantType, setSelectedPlantType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(100);

  // Fetch plants summary data
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["/api/plants/summary"],
  });

  // Fetch plants data with filters and pagination
  const { data: plantsResponse, isLoading: plantsLoading } = useQuery({
    queryKey: ["/api/plants/data", { 
      page: currentPage,
      limit: pageSize,
      search: searchTerm,
      from: fromDate, 
      to: toDate, 
      facility: selectedFacility, 
      plantType: selectedPlantType, 
      status: selectedStatus 
    }],
  });

  const plantsData = plantsResponse?.data || [];
  const pagination = plantsResponse?.pagination;

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, fromDate, toDate, selectedFacility, selectedPlantType, selectedStatus]);

  // Filter data based on search term
  const filteredData = plantsData.filter((plant: PlantData) => {
    const matchesSearch = searchTerm === "" || 
      plant.plantId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.strain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.room.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Get unique values for filters from actual data
  const facilities = [...new Set(plantsData.map((p: PlantData) => p.facility))];
  const plantTypes = [...new Set(plantsData.map((p: PlantData) => p.plantType))];
  const statuses = [...new Set(plantsData.map((p: PlantData) => p.status))];

  // Use API data for summary statistics
  const totalPlants = summary?.totalPlants || 0;
  const avgGramsPerPlant = summary?.avgGramsPerPlant || 0;
  const avgYield = summary?.avgYield || 0;
  const avgQuality = summary?.avgQuality || 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Harvested": return "bg-gray-500 text-white";
      case "Flowering": return "bg-purple-500 text-white";
      case "Vegetative": return "bg-green-500 text-white";
      case "Active": return "bg-blue-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case "Excellent": return "bg-green-500 text-white";
      case "Good": return "bg-blue-500 text-white";
      case "Fair": return "bg-yellow-500 text-white";
      case "Poor": return "bg-red-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case "Premium": return "bg-emerald-500 text-white";
      case "Standard": return "bg-blue-500 text-white";
      case "Basic": return "bg-gray-500 text-white";
      default: return "bg-gray-400 text-white";
    }
  };

  if (summaryLoading || plantsLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="grid grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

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
                <Button 
                  variant="outline"
                  className="border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Plant
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <PlantEntryForm />
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Observation
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <PlantObservationForm />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Plants</p>
                  <p className="text-2xl font-bold text-gray-900">{totalPlants.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg g/plant</p>
                  <p className="text-2xl font-bold text-emerald-600">{avgGramsPerPlant.toFixed(1)}g</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Yield</p>
                  <p className="text-2xl font-bold text-blue-600">{avgYield.toFixed(1)}g</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Quality</p>
                  <p className="text-2xl font-bold text-purple-600">{avgQuality.toFixed(1)}/10</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filter & Search
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="search"
                    placeholder="Plant ID, strain, room..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fromDate">From Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="fromDate"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="toDate">To Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="toDate"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="facility">Facility</Label>
                <Select value={selectedFacility} onValueChange={setSelectedFacility}>
                  <SelectTrigger id="facility">
                    <SelectValue placeholder="All Facilities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Facilities</SelectItem>
                    {facilities.map(facility => (
                      <SelectItem key={facility} value={facility}>
                        {facility}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="plantType">Plant Type</Label>
                <Select value={selectedPlantType} onValueChange={setSelectedPlantType}>
                  <SelectTrigger id="plantType">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {plantTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {statuses.map(status => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plant Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Plant Data ({pagination?.total || plantsData.length} plants)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plant ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Strain</TableHead>
                    <TableHead>Facility</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Planted</TableHead>
                    <TableHead>Harvest</TableHead>
                    <TableHead>g/plant</TableHead>
                    <TableHead>Yield (g)</TableHead>
                    <TableHead>Quality</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Health</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((plant: PlantData) => (
                    <TableRow key={plant.id}>
                      <TableCell className="font-medium">{plant.plantId}</TableCell>
                      <TableCell>{plant.plantType}</TableCell>
                      <TableCell>{plant.strain}</TableCell>
                      <TableCell>{plant.facility}</TableCell>
                      <TableCell>{plant.room}</TableCell>
                      <TableCell>{plant.plantedDate}</TableCell>
                      <TableCell>{plant.harvestDate || "TBD"}</TableCell>
                      <TableCell>{plant.gramsPerPlant > 0 ? plant.gramsPerPlant.toFixed(1) : "-"}</TableCell>
                      <TableCell>{plant.yield > 0 ? plant.yield.toFixed(1) : "-"}</TableCell>
                      <TableCell>
                        <Badge className={getQualityColor(plant.quality)}>
                          {plant.quality}
                        </Badge>
                      </TableCell>
                      <TableCell>{plant.qualityScore > 0 ? plant.qualityScore.toFixed(1) : "-"}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(plant.status)}>
                          {plant.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getHealthColor(plant.healthStatus)}>
                          {plant.healthStatus}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination Controls */}
            {pagination && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, pagination.total)} of {pagination.total} plants
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage <= 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center space-x-1">
                    {(() => {
                      const totalPages = pagination.totalPages;
                      const start = Math.max(1, currentPage - 2);
                      const end = Math.min(totalPages, start + 4);
                      const pages = [];
                      
                      for (let i = start; i <= end; i++) {
                        pages.push(
                          <Button
                            key={`page-${i}`}
                            variant={currentPage === i ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(i)}
                            className="w-8 h-8 p-0"
                          >
                            {i}
                          </Button>
                        );
                      }
                      return pages;
                    })()}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.min(pagination.totalPages, currentPage + 1))}
                    disabled={currentPage >= pagination.totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}