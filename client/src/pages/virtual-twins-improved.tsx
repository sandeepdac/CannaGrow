import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  Copy, 
  Plus, 
  Star,
  Leaf, 
  TrendingUp,
  Target,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Play,
  Eye,
  Calendar,
  DollarSign,
  Zap,
  Award,
  Info,
  BookOpen,
  Lightbulb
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

interface SuccessfulGrow {
  id: number;
  strain: string;
  room: string;
  stage: string;
  yieldPerSqft: number;
  thcContent: number;
  createdAt: string;
}

export default function VirtualTwinsImproved() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedGrow, setSelectedGrow] = useState<SuccessfulGrow | null>(null);
  const [selectedTwin, setSelectedTwin] = useState<VirtualTwin | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [simulationDialogOpen, setSimulationDialogOpen] = useState(false);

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

  // Fetch successful grows
  const { data: successfulGrows = [], isLoading: growsLoading } = useQuery({
    queryKey: ["/api/grows/successful"],
    queryFn: async () => {
      const response = await fetch("/api/grows/successful", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch successful grows");
      return response.json();
    },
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
      toast({ title: "Virtual Twin created successfully!", description: "You can now use this template for future grows." });
      queryClient.invalidateQueries({ queryKey: ["/api/virtual-twins"] });
      setCreateDialogOpen(false);
      setCurrentStep(1);
      setSelectedGrow(null);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to create Virtual Twin",
        description: error.message,
      });
    },
  });

  const getPerformanceRating = (value: number, metric: string) => {
    switch (metric) {
      case "yield":
        if (value >= 2.0) return { rating: "Excellent", color: "text-green-600", bg: "bg-green-100" };
        if (value >= 1.5) return { rating: "Good", color: "text-blue-600", bg: "bg-blue-100" };
        if (value >= 1.0) return { rating: "Average", color: "text-yellow-600", bg: "bg-yellow-100" };
        return { rating: "Below Average", color: "text-red-600", bg: "bg-red-100" };
      case "thc":
        if (value >= 25) return { rating: "Premium", color: "text-green-600", bg: "bg-green-100" };
        if (value >= 20) return { rating: "High", color: "text-blue-600", bg: "bg-blue-100" };
        if (value >= 15) return { rating: "Standard", color: "text-yellow-600", bg: "bg-yellow-100" };
        return { rating: "Low", color: "text-red-600", bg: "bg-red-100" };
      default:
        return { rating: "Standard", color: "text-gray-600", bg: "bg-gray-100" };
    }
  };

  const startCreationProcess = () => {
    setCreateDialogOpen(true);
    setCurrentStep(1);
  };

  if (twinsLoading || growsLoading) {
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
      {/* Header with Clear Call to Action */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">Virtual Twin Replication</h1>
            <p className="text-gray-600 text-lg">
              Clone your best performing grows and replicate success across future batches
            </p>
            <div className="flex items-center space-x-4 text-sm text-green-700 mt-3">
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4" />
                <span>Proven Results</span>
              </div>
              <div className="flex items-center space-x-1">
                <Target className="w-4 h-4" />
                <span>Predictable Outcomes</span>
              </div>
              <div className="flex items-center space-x-1">
                <TrendingUp className="w-4 h-4" />
                <span>Consistent Quality</span>
              </div>
            </div>
          </div>
          <Button 
            onClick={startCreationProcess}
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white px-8"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Virtual Twin
          </Button>
        </div>
      </div>

      {/* How It Works Section */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <CardTitle className="text-blue-900">How Virtual Twin Replication Works</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
                <span className="text-white font-bold">1</span>
              </div>
              <h3 className="font-semibold text-blue-900">Select Success</h3>
              <p className="text-sm text-blue-700">Choose from your high-performing completed grows with excellent yields and quality</p>
            </div>
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
                <span className="text-white font-bold">2</span>
              </div>
              <h3 className="font-semibold text-blue-900">Create Template</h3>
              <p className="text-sm text-blue-700">System captures all growing conditions, schedules, and environmental settings</p>
            </div>
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
                <span className="text-white font-bold">3</span>
              </div>
              <h3 className="font-semibold text-blue-900">Replicate Results</h3>
              <p className="text-sm text-blue-700">Apply the template to new grows for consistent, predictable outcomes</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Virtual Twins */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Your Virtual Twins</h2>
          <div className="text-sm text-gray-500">
            {virtualTwins.length} template{virtualTwins.length !== 1 ? 's' : ''} available
          </div>
        </div>

        {virtualTwins.length === 0 ? (
          <Card className="p-12 text-center border-dashed border-2 border-gray-300">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <Copy className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No Virtual Twins Yet</h3>
              <p className="text-gray-500 max-w-md mx-auto">
                Create your first Virtual Twin from a successful grow to start building your replication library
              </p>
              <Button 
                onClick={startCreationProcess}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Get Started
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {virtualTwins.map((twin: VirtualTwin) => (
              <Card key={twin.id} className="hover:shadow-lg transition-all duration-200 group">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg group-hover:text-green-600 transition-colors">
                        {twin.name}
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Leaf className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-600">{twin.strain}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <Badge variant={twin.isActive ? "default" : "secondary"} className="bg-green-100 text-green-800">
                        {twin.isActive ? "Active" : "Inactive"}
                      </Badge>
                      {twin.usageCount > 0 && (
                        <div className="flex items-center text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                          <Star className="w-3 h-3 mr-1" />
                          {twin.usageCount} uses
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Performance Indicators */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Yield Performance</span>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getPerformanceRating(twin.sourceYieldPerSqft, "yield").bg} ${getPerformanceRating(twin.sourceYieldPerSqft, "yield").color}`}>
                        {twin.sourceYieldPerSqft}g/sqft • {getPerformanceRating(twin.sourceYieldPerSqft, "yield").rating}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">THC Content</span>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getPerformanceRating(twin.sourceThcContent, "thc").bg} ${getPerformanceRating(twin.sourceThcContent, "thc").color}`}>
                        {twin.sourceThcContent}% • {getPerformanceRating(twin.sourceThcContent, "thc").rating}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Cycle Length</span>
                      <div className="text-sm font-medium text-gray-700">
                        {twin.sourceCycleLength} days
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Cost Efficiency</span>
                      <div className="text-sm font-medium text-gray-700">
                        ${twin.sourceCostPerGram}/gram
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  {twin.tags && twin.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {twin.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs border-green-200 text-green-700">
                          {tag}
                        </Badge>
                      ))}
                      {twin.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{twin.tags.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-2 pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedTwin(twin)}
                      className="flex-1 border-green-200 text-green-700 hover:bg-green-50"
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
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Creation Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Create Virtual Twin Template</DialogTitle>
            <DialogDescription>
              Transform your successful grow into a replicable template for future batches
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6">
            <CreateTwinWizard
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              successfulGrows={successfulGrows}
              selectedGrow={selectedGrow}
              setSelectedGrow={setSelectedGrow}
              onSubmit={(data) => createTwinMutation.mutate(data)}
              isLoading={createTwinMutation.isPending}
              onClose={() => {
                setCreateDialogOpen(false);
                setCurrentStep(1);
                setSelectedGrow(null);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Use Template Dialog */}
      <Dialog open={simulationDialogOpen} onOpenChange={setSimulationDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Apply Virtual Twin Template</DialogTitle>
            <DialogDescription>
              Configure how to apply "{selectedTwin?.name}" to your next grow
            </DialogDescription>
          </DialogHeader>
          {selectedTwin && (
            <ApplyTemplateForm
              twin={selectedTwin}
              onClose={() => setSimulationDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Enhanced Creation Wizard Component
function CreateTwinWizard({ 
  currentStep, 
  setCurrentStep, 
  successfulGrows, 
  selectedGrow, 
  setSelectedGrow, 
  onSubmit, 
  isLoading,
  onClose 
}: any) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    tags: "",
  });

  const handleGrowSelection = (grow: SuccessfulGrow) => {
    setSelectedGrow(grow);
    setFormData({
      ...formData,
      name: `${grow.strain} High-Performance Template`,
      description: `Proven template based on successful ${grow.strain} grow with ${grow.yieldPerSqft}g/sqft yield and ${grow.thcContent}% THC`
    });
    setCurrentStep(2);
  };

  const handleSubmit = () => {
    onSubmit({
      sourceGrowId: selectedGrow.id,
      name: formData.name,
      description: formData.description,
      tags: formData.tags.split(",").map((tag: string) => tag.trim()).filter(Boolean),
    });
  };

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="flex items-center space-x-4">
        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep >= 1 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
          {currentStep > 1 ? <CheckCircle className="w-5 h-5" /> : '1'}
        </div>
        <div className={`flex-1 h-2 rounded ${currentStep >= 2 ? 'bg-green-600' : 'bg-gray-200'}`}></div>
        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep >= 2 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
          {currentStep > 2 ? <CheckCircle className="w-5 h-5" /> : '2'}
        </div>
      </div>

      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold">Select Your Best Performing Grow</h3>
            <p className="text-gray-600">Choose a completed grow with excellent results to use as your template</p>
          </div>

          {successfulGrows.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-2 border-orange-300 bg-orange-50">
              <AlertCircle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="font-semibold text-orange-800 mb-2">No Successful Grows Available</h3>
              <p className="text-orange-700 text-sm">
                You need at least one completed grow with good performance (&gt;1.0g/sqft yield) to create a Virtual Twin.
                Complete some grows first, then return to create templates.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {successfulGrows.map((grow: SuccessfulGrow) => (
                <Card 
                  key={grow.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-green-500"
                  onClick={() => handleGrowSelection(grow)}
                >
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg">{grow.strain}</h4>
                        <Badge className="bg-green-100 text-green-800">Room {grow.room}</Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-1">
                          <span className="text-gray-500">Yield Performance</span>
                          <div className={`font-medium ${getPerformanceRating(grow.yieldPerSqft, "yield").color}`}>
                            {grow.yieldPerSqft}g/sqft
                          </div>
                          <div className={`text-xs px-2 py-1 rounded ${getPerformanceRating(grow.yieldPerSqft, "yield").bg} ${getPerformanceRating(grow.yieldPerSqft, "yield").color}`}>
                            {getPerformanceRating(grow.yieldPerSqft, "yield").rating}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <span className="text-gray-500">THC Content</span>
                          <div className={`font-medium ${getPerformanceRating(grow.thcContent, "thc").color}`}>
                            {grow.thcContent}%
                          </div>
                          <div className={`text-xs px-2 py-1 rounded ${getPerformanceRating(grow.thcContent, "thc").bg} ${getPerformanceRating(grow.thcContent, "thc").color}`}>
                            {getPerformanceRating(grow.thcContent, "thc").rating}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-xs text-gray-500">
                          Completed: {new Date(grow.createdAt).toLocaleDateString()}
                        </span>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700">
                          Select This Grow
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {currentStep === 2 && selectedGrow && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold">Configure Your Virtual Twin</h3>
            <p className="text-gray-600">Add details to make this template easy to find and use</p>
          </div>

          {/* Selected Grow Summary */}
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900">{selectedGrow.strain} - Room {selectedGrow.room}</h4>
                  <div className="flex items-center space-x-4 text-sm text-green-700 mt-1">
                    <span>{selectedGrow.yieldPerSqft}g/sqft yield</span>
                    <span>•</span>
                    <span>{selectedGrow.thcContent}% THC</span>
                    <span>•</span>
                    <span>Completed {new Date(selectedGrow.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </CardContent>
          </Card>

          {/* Configuration Form */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-base font-medium">Template Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., OG Kush High Yield Template"
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-base font-medium">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what makes this grow special and when to use this template"
                rows={3}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="tags" className="text-base font-medium">
                Tags <span className="text-sm text-gray-500">(comma-separated)</span>
              </Label>
              <Input
                id="tags"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="e.g., high-yield, indoor, hydroponic, premium"
                className="mt-1"
              />
            </div>
          </div>

          <div className="flex justify-between pt-6 border-t">
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Back to Selection
            </Button>
            <div className="space-x-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={isLoading || !formData.name.trim()}
                className="bg-green-600 hover:bg-green-700"
              >
                {isLoading ? "Creating Template..." : "Create Virtual Twin"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Simplified Apply Template Form
function ApplyTemplateForm({ twin, onClose }: any) {
  const [formData, setFormData] = useState({
    targetRoom: "",
    growName: "",
    plannedStartDate: "",
    modifications: "",
  });

  const handleApply = () => {
    // This would integrate with your grow planning system
    alert(`Template "${twin.name}" configured for application!\n\nNext steps:\n1. Create new grow with these settings\n2. Apply environmental configurations\n3. Follow lighting and nutrition schedules`);
    onClose();
  };

  return (
    <div className="space-y-6">
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-semibold text-blue-900 mb-2">Template: {twin.name}</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-blue-700">Expected Yield:</span>
              <div className="font-medium">{twin.sourceYieldPerSqft}g/sqft</div>
            </div>
            <div>
              <span className="text-blue-700">Expected THC:</span>
              <div className="font-medium">{twin.sourceThcContent}%</div>
            </div>
            <div>
              <span className="text-blue-700">Cycle Length:</span>
              <div className="font-medium">{twin.sourceCycleLength} days</div>
            </div>
            <div>
              <span className="text-blue-700">Cost Target:</span>
              <div className="font-medium">${twin.sourceCostPerGram}/gram</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div>
          <Label htmlFor="growName">New Grow Name</Label>
          <Input
            id="growName"
            value={formData.growName}
            onChange={(e) => setFormData({ ...formData, growName: e.target.value })}
            placeholder="e.g., OG Kush Batch 2024-Q1"
          />
        </div>

        <div>
          <Label htmlFor="targetRoom">Target Room</Label>
          <Select value={formData.targetRoom} onValueChange={(value) => setFormData({ ...formData, targetRoom: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select cultivation room" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="room-a">Room A (Standard)</SelectItem>
              <SelectItem value="room-b">Room B (Premium)</SelectItem>
              <SelectItem value="greenhouse">Greenhouse</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="plannedStartDate">Planned Start Date</Label>
          <Input
            id="plannedStartDate"
            type="date"
            value={formData.plannedStartDate}
            onChange={(e) => setFormData({ ...formData, plannedStartDate: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="modifications">Planned Modifications (Optional)</Label>
          <Textarea
            id="modifications"
            value={formData.modifications}
            onChange={(e) => setFormData({ ...formData, modifications: e.target.value })}
            placeholder="Any changes you plan to make to the original template..."
            rows={3}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-6 border-t">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button 
          onClick={handleApply}
          className="bg-green-600 hover:bg-green-700"
          disabled={!formData.growName.trim() || !formData.targetRoom}
        >
          Apply Template
        </Button>
      </div>
    </div>
  );
}

// Helper function for performance ratings
function getPerformanceRating(value: number, metric: string) {
  switch (metric) {
    case "yield":
      if (value >= 2.0) return { rating: "Excellent", color: "text-green-600", bg: "bg-green-100" };
      if (value >= 1.5) return { rating: "Good", color: "text-blue-600", bg: "bg-blue-100" };
      if (value >= 1.0) return { rating: "Average", color: "text-yellow-600", bg: "bg-yellow-100" };
      return { rating: "Below Average", color: "text-red-600", bg: "bg-red-100" };
    case "thc":
      if (value >= 25) return { rating: "Premium", color: "text-green-600", bg: "bg-green-100" };
      if (value >= 20) return { rating: "High", color: "text-blue-600", bg: "bg-blue-100" };
      if (value >= 15) return { rating: "Standard", color: "text-yellow-600", bg: "bg-yellow-100" };
      return { rating: "Low", color: "text-red-600", bg: "bg-red-100" };
    default:
      return { rating: "Standard", color: "text-gray-600", bg: "bg-gray-100" };
  }
}