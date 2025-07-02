import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Copy, 
  Play, 
  TrendingUp, 
  Zap, 
  Leaf, 
  DollarSign, 
  Clock,
  Star,
  Settings,
  BarChart3,
  Target,
  Beaker,
  Plus,
  Eye,
  Activity
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VirtualTwin {
  id: number;
  name: string;
  strain: string;
  description: string;
  sourceYieldPerSqft: number;
  sourceThcContent: number;
  sourceCostPerGram: number;
  sourceCycleLength: number;
  usageCount: number;
  avgReplicationYield: number;
  isActive: boolean;
  createdAt: string;
  tags: string[];
}

interface ReplicationSimulation {
  id: number;
  simulationName: string;
  estimatedYield: number;
  estimatedQuality: number;
  estimatedCosts: number;
  estimatedProfit: number;
  confidenceScore: number;
  createdAt: string;
}

export default function VirtualTwins() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTwin, setSelectedTwin] = useState<VirtualTwin | null>(null);
  const [simulationDialogOpen, setSimulationDialogOpen] = useState(false);
  const [createTwinDialogOpen, setCreateTwinDialogOpen] = useState(false);

  // Fetch virtual twins
  const { data: virtualTwins = [], isLoading: twinsLoading } = useQuery({
    queryKey: ["/api/virtual-twins"],
    queryFn: async () => {
      const response = await fetch("/api/virtual-twins", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch virtual twins");
      return response.json();
    },
  });

  // Fetch successful grows for creating new twins
  const { data: successfulGrows = [] } = useQuery({
    queryKey: ["/api/grows/successful"],
    queryFn: async () => {
      const response = await fetch("/api/grows/successful", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch successful grows");
      return response.json();
    },
  });

  // Fetch simulations for selected twin
  const { data: simulations = [] } = useQuery({
    queryKey: ["/api/virtual-twins", selectedTwin?.id, "simulations"],
    queryFn: async () => {
      if (!selectedTwin) return [];
      const response = await fetch(`/api/virtual-twins/${selectedTwin.id}/simulations`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch simulations");
      return response.json();
    },
    enabled: !!selectedTwin,
  });

  // Create virtual twin mutation
  const createTwinMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/virtual-twins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create virtual twin");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Virtual twin created successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/virtual-twins"] });
      setCreateTwinDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to create virtual twin",
        description: error.message,
      });
    },
  });

  // Run simulation mutation
  const runSimulationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/virtual-twins/${selectedTwin?.id}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to run simulation");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Simulation completed successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/virtual-twins", selectedTwin?.id, "simulations"] });
      setSimulationDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to run simulation",
        description: error.message,
      });
    },
  });

  const getPerformanceColor = (value: number, metric: string) => {
    switch (metric) {
      case "yield":
        return value >= 1.5 ? "text-green-600" : value >= 1.0 ? "text-yellow-600" : "text-red-600";
      case "thc":
        return value >= 20 ? "text-green-600" : value >= 15 ? "text-yellow-600" : "text-red-600";
      case "cost":
        return value <= 2 ? "text-green-600" : value <= 4 ? "text-yellow-600" : "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  if (twinsLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Virtual Twin Replication</h1>
          <p className="text-gray-600 mt-2">
            Clone your best grows and simulate outcomes before applying to new batches
          </p>
        </div>
        <Dialog open={createTwinDialogOpen} onOpenChange={setCreateTwinDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-cannabis-500 hover:bg-cannabis-600">
              <Plus className="w-4 h-4 mr-2" />
              Create Virtual Twin
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Virtual Twin from Successful Grow</DialogTitle>
              <DialogDescription>
                Select a high-performing batch to create a replicable template
              </DialogDescription>
            </DialogHeader>
            <CreateTwinForm
              successfulGrows={successfulGrows}
              onSubmit={(data) => createTwinMutation.mutate(data)}
              isLoading={createTwinMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Virtual Twins Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {virtualTwins.map((twin: VirtualTwin) => (
          <Card key={twin.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{twin.name}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge variant={twin.isActive ? "default" : "secondary"}>
                    {twin.isActive ? "Active" : "Inactive"}
                  </Badge>
                  {twin.usageCount > 0 && (
                    <div className="flex items-center text-xs text-gray-500">
                      <Star className="w-3 h-3 mr-1" />
                      {twin.usageCount} uses
                    </div>
                  )}
                </div>
              </div>
              <CardDescription>
                <div className="flex items-center space-x-2">
                  <Leaf className="w-4 h-4" />
                  <span>{twin.strain}</span>
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Performance Metrics */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Yield/sqft:</span>
                    <span className={`font-medium ${getPerformanceColor(twin.sourceYieldPerSqft, "yield")}`}>
                      {twin.sourceYieldPerSqft} g
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">THC:</span>
                    <span className={`font-medium ${getPerformanceColor(twin.sourceThcContent, "thc")}`}>
                      {twin.sourceThcContent}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Cost/gram:</span>
                    <span className={`font-medium ${getPerformanceColor(twin.sourceCostPerGram, "cost")}`}>
                      ${twin.sourceCostPerGram}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Cycle:</span>
                    <span className="font-medium text-gray-700">{twin.sourceCycleLength} days</span>
                  </div>
                </div>

                {/* Tags */}
                {twin.tags && twin.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {twin.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {twin.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{twin.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedTwin(twin)}
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedTwin(twin);
                      setSimulationDialogOpen(true);
                    }}
                    className="flex-1 bg-cannabis-500 hover:bg-cannabis-600"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Simulate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {virtualTwins.length === 0 && (
        <Card className="p-12 text-center">
          <div className="space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <Copy className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No Virtual Twins Yet</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Create your first virtual twin from a successful grow to start replicating best practices
            </p>
            <Button onClick={() => setCreateTwinDialogOpen(true)} className="bg-cannabis-500 hover:bg-cannabis-600">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Virtual Twin
            </Button>
          </div>
        </Card>
      )}

      {/* Virtual Twin Details Dialog */}
      {selectedTwin && !simulationDialogOpen && (
        <VirtualTwinDetailsDialog
          twin={selectedTwin}
          simulations={simulations}
          onClose={() => setSelectedTwin(null)}
          onSimulate={() => setSimulationDialogOpen(true)}
        />
      )}

      {/* Simulation Dialog */}
      <Dialog open={simulationDialogOpen} onOpenChange={setSimulationDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Run Predictive Simulation</DialogTitle>
            <DialogDescription>
              Configure parameters and get AI predictions for replicating "{selectedTwin?.name}"
            </DialogDescription>
          </DialogHeader>
          {selectedTwin && (
            <SimulationForm
              twin={selectedTwin}
              onSubmit={(data) => runSimulationMutation.mutate(data)}
              isLoading={runSimulationMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Create Twin Form Component
function CreateTwinForm({ successfulGrows, onSubmit, isLoading }: any) {
  const [formData, setFormData] = useState({
    sourceGrowId: "",
    name: "",
    description: "",
    tags: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      tags: formData.tags.split(",").map(tag => tag.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="sourceGrow">Source Grow Batch</Label>
        <Select value={formData.sourceGrowId} onValueChange={(value) => setFormData({ ...formData, sourceGrowId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select a successful grow to clone" />
          </SelectTrigger>
          <SelectContent>
            {successfulGrows.map((grow: any) => (
              <SelectItem key={grow.id} value={grow.id.toString()}>
                {grow.strain} - Room {grow.room} ({grow.yieldPerSqft}g/sqft, {grow.thcContent}% THC)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="name">Virtual Twin Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., OG Kush High Yield Template"
          required
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe what makes this grow special and when to use this template"
          rows={3}
        />
      </div>

      <div>
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          placeholder="e.g., high-yield, indoor, hydroponic"
        />
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="bg-cannabis-500 hover:bg-cannabis-600">
          {isLoading ? "Creating..." : "Create Virtual Twin"}
        </Button>
      </div>
    </form>
  );
}

// Virtual Twin Details Dialog Component
function VirtualTwinDetailsDialog({ twin, simulations, onClose, onSimulate }: any) {
  return (
    <Dialog open={!!twin} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Copy className="w-5 h-5" />
            <span>{twin.name}</span>
          </DialogTitle>
          <DialogDescription>{twin.description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="configuration">Configuration</TabsTrigger>
            <TabsTrigger value="simulations">Simulations</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                title="Yield per sqft"
                value={`${twin.sourceYieldPerSqft}g`}
                icon={<TrendingUp className="w-4 h-4" />}
                trend="+12% vs avg"
              />
              <MetricCard
                title="THC Content"
                value={`${twin.sourceThcContent}%`}
                icon={<Beaker className="w-4 h-4" />}
                trend="+2.1% vs avg"
              />
              <MetricCard
                title="Cost per Gram"
                value={`$${twin.sourceCostPerGram}`}
                icon={<DollarSign className="w-4 h-4" />}
                trend="-8% vs avg"
              />
              <MetricCard
                title="Cycle Length"
                value={`${twin.sourceCycleLength} days`}
                icon={<Clock className="w-4 h-4" />}
                trend="On schedule"
              />
            </div>
          </TabsContent>

          <TabsContent value="configuration" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center">
                    <Zap className="w-4 h-4 mr-2" />
                    Lighting Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div>Veg: 18/6 cycle</div>
                  <div>Flower: 12/12 cycle</div>
                  <div>PPFD: 400-600 μmol/m²/s</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center">
                    <Activity className="w-4 h-4 mr-2" />
                    Environment
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div>Temp: 75-80°F day, 65-70°F night</div>
                  <div>Humidity: 40-50% flower</div>
                  <div>CO2: 800-1200 ppm</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center">
                    <Leaf className="w-4 h-4 mr-2" />
                    Nutrition
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div>EC: 1.2-1.8</div>
                  <div>pH: 5.8-6.2</div>
                  <div>Custom nutrient schedule</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="simulations" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Recent Simulations</h3>
              <Button onClick={onSimulate} className="bg-cannabis-500 hover:bg-cannabis-600">
                <Play className="w-4 h-4 mr-2" />
                Run New Simulation
              </Button>
            </div>
            
            <div className="space-y-3">
              {simulations.map((sim: ReplicationSimulation) => (
                <Card key={sim.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{sim.simulationName}</h4>
                        <p className="text-sm text-gray-500">
                          Confidence: {(sim.confidenceScore * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          Est. Yield: {sim.estimatedYield}g/sqft
                        </div>
                        <div className="text-sm text-green-600">
                          Est. Profit: ${sim.estimatedProfit}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Replication Success Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">87%</div>
                  <div className="text-sm text-gray-500">
                    Based on {twin.usageCount} replications
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Average Yield Variance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">+5.2%</div>
                  <div className="text-sm text-gray-500">
                    vs original batch
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// Simulation Form Component
function SimulationForm({ twin, onSubmit, isLoading }: any) {
  const [formData, setFormData] = useState({
    simulationName: `${twin.name} Simulation ${new Date().toLocaleDateString()}`,
    targetRoom: "",
    modifications: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="simulationName">Simulation Name</Label>
        <Input
          id="simulationName"
          value={formData.simulationName}
          onChange={(e) => setFormData({ ...formData, simulationName: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="targetRoom">Target Room/Environment</Label>
        <Select value={formData.targetRoom} onValueChange={(value) => setFormData({ ...formData, targetRoom: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select target growing environment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="room-a">Room A - 400 sqft</SelectItem>
            <SelectItem value="room-b">Room B - 600 sqft</SelectItem>
            <SelectItem value="greenhouse">Greenhouse - 1200 sqft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="modifications">Proposed Modifications (Optional)</Label>
        <Textarea
          id="modifications"
          value={formData.modifications}
          onChange={(e) => setFormData({ ...formData, modifications: e.target.value })}
          placeholder="e.g., Increase CO2 to 1000ppm, extend veg period by 1 week..."
          rows={3}
        />
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="bg-cannabis-500 hover:bg-cannabis-600">
          {isLoading ? "Running Simulation..." : "Run Simulation"}
        </Button>
      </div>
    </form>
  );
}

// Metric Card Component
function MetricCard({ title, value, icon, trend }: any) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-xl font-bold">{value}</p>
            <p className="text-xs text-green-600">{trend}</p>
          </div>
          <div className="text-gray-400">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}