import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Wind, 
  Thermometer, 
  Droplets, 
  Timer, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  Plus,
  Eye,
  Calendar,
  Scale,
  Target,
  Activity
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

// Form schemas
const cureRoomSchema = z.object({
  name: z.string().min(1, "Room name is required"),
  location: z.string().optional(),
  capacity: z.number().min(1, "Capacity must be greater than 0"),
});

const cureBatchSchema = z.object({
  cureRoomId: z.number(),
  strain: z.string().min(1, "Strain is required"),
  batchName: z.string().min(1, "Batch name is required"),
  initialWeight: z.number().min(0.1, "Initial weight must be greater than 0"),
  targetMoisture: z.number().min(8).max(15).default(12),
  harvestId: z.number().optional(),
});

const environmentProfileSchema = z.object({
  name: z.string().min(1, "Profile name is required"),
  strain: z.string().optional(),
  cureStage: z.enum(["drying", "sweating", "sealed_cure"]),
  targetTemperature: z.number().min(15).max(25),
  targetHumidity: z.number().min(45).max(65),
  airExchangeRate: z.number().min(0.5).max(10),
  duration: z.number().min(1).max(90),
  description: z.string().optional(),
});

const environmentReadingSchema = z.object({
  cureBatchId: z.number(),
  cureRoomId: z.number(),
  temperature: z.number(),
  humidity: z.number(),
  airExchange: z.number().optional(),
  estimatedMoisture: z.number().optional(),
  weightReading: z.number().optional(),
});

export default function CureRoomManagement() {
  const [selectedBatch, setSelectedBatch] = useState<number | null>(null);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showCreateBatch, setShowCreateBatch] = useState(false);
  const [showCreateProfile, setShowCreateProfile] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch cure rooms
  const { data: cureRooms = [], isLoading: roomsLoading } = useQuery({
    queryKey: ["/api/cure-rooms"],
    retry: false,
  });

  // Fetch cure batches
  const { data: cureBatches = [], isLoading: batchesLoading } = useQuery({
    queryKey: ["/api/cure-batches"],
    retry: false,
  });

  // Fetch environment profiles
  const { data: environmentProfiles = [] } = useQuery({
    queryKey: ["/api/cure-environment-profiles"],
    retry: false,
  });

  // Mutations
  const createRoomMutation = useMutation({
    mutationFn: (data: any) => apiRequest("/api/cure-rooms", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cure-rooms"] });
      setShowCreateRoom(false);
    },
  });

  const createBatchMutation = useMutation({
    mutationFn: (data: any) => apiRequest("/api/cure-batches", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cure-batches"] });
      setShowCreateBatch(false);
    },
  });

  const createProfileMutation = useMutation({
    mutationFn: (data: any) => apiRequest("/api/cure-environment-profiles", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cure-environment-profiles"] });
      setShowCreateProfile(false);
    },
  });

  // Forms
  const roomForm = useForm({
    resolver: zodResolver(cureRoomSchema),
    defaultValues: { name: "", location: "", capacity: 50 },
  });

  const batchForm = useForm({
    resolver: zodResolver(cureBatchSchema),
    defaultValues: { 
      cureRoomId: 0, 
      strain: "", 
      batchName: "", 
      initialWeight: 0, 
      targetMoisture: 12 
    },
  });

  const profileForm = useForm({
    resolver: zodResolver(environmentProfileSchema),
    defaultValues: {
      name: "",
      strain: "",
      cureStage: "drying" as const,
      targetTemperature: 20,
      targetHumidity: 55,
      airExchangeRate: 2,
      duration: 14,
      description: "",
    },
  });

  const onCreateRoom = (data: any) => {
    createRoomMutation.mutate(data);
  };

  const onCreateBatch = (data: any) => {
    createBatchMutation.mutate(data);
  };

  const onCreateProfile = (data: any) => {
    createProfileMutation.mutate(data);
  };

  const getCureStageColor = (stage: string) => {
    switch (stage) {
      case "drying": return "bg-yellow-500";
      case "sweating": return "bg-orange-500";
      case "sealed_cure": return "bg-blue-500";
      case "complete": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getCureStageText = (stage: string) => {
    switch (stage) {
      case "drying": return "Drying";
      case "sweating": return "Sweating";
      case "sealed_cure": return "Sealed Cure";
      case "complete": return "Complete";
      default: return "Unknown";
    }
  };

  if (roomsLoading || batchesLoading) {
    return (
      <div className="p-8">
        <div className="space-y-4">
          <div className="h-8 bg-gradient-to-r from-emerald-500/20 to-green-500/20 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gradient-to-r from-emerald-500/10 to-green-500/10 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
            🌬️ Cure Room Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Post-harvest curing science with strain-specific profiles and real-time monitoring
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateRoom} onOpenChange={setShowCreateRoom}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Cure Room
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Cure Room</DialogTitle>
                <DialogDescription>
                  Set up a new cure room for post-harvest processing
                </DialogDescription>
              </DialogHeader>
              <Form {...roomForm}>
                <form onSubmit={roomForm.handleSubmit(onCreateRoom)} className="space-y-4">
                  <FormField
                    control={roomForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Room Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Cure Room A" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={roomForm.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder="Building 1, Floor 2" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={roomForm.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Capacity (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={createRoomMutation.isPending}>
                    {createRoomMutation.isPending ? "Creating..." : "Create Room"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showCreateBatch} onOpenChange={setShowCreateBatch}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Start Batch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Start New Cure Batch</DialogTitle>
                <DialogDescription>
                  Begin curing a new harvest batch
                </DialogDescription>
              </DialogHeader>
              <Form {...batchForm}>
                <form onSubmit={batchForm.handleSubmit(onCreateBatch)} className="space-y-4">
                  <FormField
                    control={batchForm.control}
                    name="cureRoomId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cure Room</FormLabel>
                        <Select 
                          onValueChange={(value) => field.onChange(Number(value))}
                          defaultValue={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select cure room" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {cureRooms.map((room: any) => (
                              <SelectItem key={room.id} value={room.id.toString()}>
                                {room.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={batchForm.control}
                      name="strain"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Strain</FormLabel>
                          <FormControl>
                            <Input placeholder="OG Kush" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={batchForm.control}
                      name="batchName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Batch Name</FormLabel>
                          <FormControl>
                            <Input placeholder="OGK-2024-001" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={batchForm.control}
                      name="initialWeight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Initial Weight (kg)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1"
                              {...field} 
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={batchForm.control}
                      name="targetMoisture"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Moisture (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1"
                              {...field} 
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={createBatchMutation.isPending}>
                    {createBatchMutation.isPending ? "Starting..." : "Start Batch"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="batches">Active Batches</TabsTrigger>
          <TabsTrigger value="rooms">Cure Rooms</TabsTrigger>
          <TabsTrigger value="profiles">Environment Profiles</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Batches</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cureBatches.filter((b: any) => b.cureStage !== 'complete').length}</div>
                <p className="text-xs text-muted-foreground">
                  +{cureBatches.filter((b: any) => {
                    const startDate = new Date(b.startDate);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return startDate > weekAgo;
                  }).length} this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
                <Scale className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {cureRooms.reduce((sum: number, room: any) => sum + (room.capacity || 0), 0)} kg
                </div>
                <p className="text-xs text-muted-foreground">
                  Across {cureRooms.length} cure rooms
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Quality Score</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {cureBatches.filter((b: any) => b.qualityScore).length > 0 
                    ? Math.round(cureBatches.filter((b: any) => b.qualityScore).reduce((sum: number, b: any) => sum + Number(b.qualityScore), 0) / cureBatches.filter((b: any) => b.qualityScore).length)
                    : 0
                  }/100
                </div>
                <p className="text-xs text-muted-foreground">
                  From completed batches
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {cureBatches.length > 0 
                    ? Math.round((cureBatches.filter((b: any) => b.cureStage === 'complete').length / cureBatches.length) * 100)
                    : 0
                  }%
                </div>
                <p className="text-xs text-muted-foreground">
                  Batches reaching completion
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Active Batches Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Active Batch Progress</CardTitle>
              <CardDescription>
                Real-time monitoring of curing batches across all stages
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cureBatches.filter((batch: any) => batch.cureStage !== 'complete').map((batch: any) => (
                  <div key={batch.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{batch.batchName}</h4>
                        <Badge className={getCureStageColor(batch.cureStage)}>
                          {getCureStageText(batch.cureStage)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>Strain: {batch.strain}</span>
                        <span>Started: {new Date(batch.startDate).toLocaleDateString()}</span>
                        <span>Target: {batch.targetMoisture}% moisture</span>
                      </div>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span>Cure Progress</span>
                          <span>
                            {batch.cureStage === 'drying' ? '25%' : 
                             batch.cureStage === 'sweating' ? '60%' : 
                             batch.cureStage === 'sealed_cure' ? '90%' : '100%'}
                          </span>
                        </div>
                        <Progress 
                          value={
                            batch.cureStage === 'drying' ? 25 : 
                            batch.cureStage === 'sweating' ? 60 : 
                            batch.cureStage === 'sealed_cure' ? 90 : 100
                          } 
                          className="h-2"
                        />
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Monitor
                    </Button>
                  </div>
                ))}
                {cureBatches.filter((batch: any) => batch.cureStage !== 'complete').length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No active batches. Start a new cure batch to begin monitoring.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Active Batches Tab */}
        <TabsContent value="batches" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cureBatches.map((batch: any) => (
              <Card key={batch.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{batch.batchName}</CardTitle>
                    <Badge className={getCureStageColor(batch.cureStage)}>
                      {getCureStageText(batch.cureStage)}
                    </Badge>
                  </div>
                  <CardDescription>
                    {batch.strain} • Started {new Date(batch.startDate).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Initial Weight</p>
                      <p className="font-semibold">{batch.initialWeight} kg</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Target Moisture</p>
                      <p className="font-semibold">{batch.targetMoisture}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Cure Room</p>
                      <p className="font-semibold">{batch.cureRoomName || 'Unknown'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Quality Score</p>
                      <p className="font-semibold">
                        {batch.qualityScore ? `${batch.qualityScore}/100` : 'Pending'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <Button variant="outline" className="w-full">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Cure Rooms Tab */}
        <TabsContent value="rooms" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {cureRooms.map((room: any) => (
              <Card key={room.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {room.name}
                    <Wind className="h-5 w-5 text-muted-foreground" />
                  </CardTitle>
                  <CardDescription>{room.location || 'No location specified'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Capacity</span>
                      <span className="font-semibold">{room.capacity} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Active Batches</span>
                      <span className="font-semibold">
                        {cureBatches.filter((b: any) => b.cureRoomId === room.id && b.cureStage !== 'complete').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Status</span>
                      <Badge variant={room.isActive ? "default" : "secondary"}>
                        {room.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Environment Profiles Tab */}
        <TabsContent value="profiles" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Cure Environment Profiles</h3>
            <Dialog open={showCreateProfile} onOpenChange={setShowCreateProfile}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Profile
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Environment Profile</DialogTitle>
                  <DialogDescription>
                    Define strain-specific curing parameters
                  </DialogDescription>
                </DialogHeader>
                <Form {...profileForm}>
                  <form onSubmit={profileForm.handleSubmit(onCreateProfile)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={profileForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Profile Name</FormLabel>
                            <FormControl>
                              <Input placeholder="High Terpene Cure" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="strain"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Strain (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="OG Kush" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={profileForm.control}
                      name="cureStage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cure Stage</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="drying">Drying</SelectItem>
                              <SelectItem value="sweating">Sweating</SelectItem>
                              <SelectItem value="sealed_cure">Sealed Cure</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={profileForm.control}
                        name="targetTemperature"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Temperature (°C)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="targetHumidity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Humidity (%)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={profileForm.control}
                        name="airExchangeRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Air Exchange (/hr)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                step="0.1"
                                {...field} 
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Duration (days)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={profileForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Low-temperature cure for maximum terpene preservation..."
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={createProfileMutation.isPending}>
                      {createProfileMutation.isPending ? "Creating..." : "Create Profile"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {environmentProfiles.map((profile: any) => (
              <Card key={profile.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {profile.name}
                    {profile.isDefault && <Badge>Default</Badge>}
                  </CardTitle>
                  <CardDescription>
                    {profile.strain ? `For ${profile.strain}` : 'General profile'} • {getCureStageText(profile.cureStage)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Thermometer className="h-4 w-4 text-red-500" />
                      <span>{profile.targetTemperature}°C</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Droplets className="h-4 w-4 text-blue-500" />
                      <span>{profile.targetHumidity}%</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Wind className="h-4 w-4 text-gray-500" />
                      <span>{profile.airExchangeRate}/hr</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Timer className="h-4 w-4 text-green-500" />
                      <span>{profile.duration} days</span>
                    </div>
                  </div>
                  {profile.description && (
                    <p className="text-sm text-muted-foreground mt-3 pt-3 border-t">
                      {profile.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Cure Stage Distribution</CardTitle>
                <CardDescription>Current batch stages across all cure rooms</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['drying', 'sweating', 'sealed_cure', 'complete'].map((stage) => {
                    const count = cureBatches.filter((b: any) => b.cureStage === stage).length;
                    const percentage = cureBatches.length > 0 ? (count / cureBatches.length) * 100 : 0;
                    return (
                      <div key={stage} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded ${getCureStageColor(stage)}`} />
                          <span className="text-sm">{getCureStageText(stage)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-muted rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getCureStageColor(stage)}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-8 text-right">{count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Score Trends</CardTitle>
                <CardDescription>Average quality scores by strain</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(
                    cureBatches
                      .filter((b: any) => b.qualityScore)
                      .reduce((acc: any, batch: any) => {
                        if (!acc[batch.strain]) {
                          acc[batch.strain] = { total: 0, count: 0 };
                        }
                        acc[batch.strain].total += Number(batch.qualityScore);
                        acc[batch.strain].count += 1;
                        return acc;
                      }, {})
                  ).map(([strain, data]: [string, any]) => {
                    const average = Math.round(data.total / data.count);
                    return (
                      <div key={strain} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{strain}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-muted rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500"
                              style={{ width: `${average}%` }}
                            />
                          </div>
                          <span className="text-sm w-12 text-right">{average}/100</span>
                        </div>
                      </div>
                    );
                  })}
                  {cureBatches.filter((b: any) => b.qualityScore).length === 0 && (
                    <div className="text-center text-muted-foreground text-sm py-4">
                      No quality scores available yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}