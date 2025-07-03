import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Wifi, WifiOff, Cpu, Thermometer, Droplets, Wind, 
  Lightbulb, Plus, Search, Settings, AlertTriangle,
  Activity, Router, Smartphone, Zap, LogIn
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface IoTDevice {
  id: number;
  deviceName: string;
  brand: string;
  model: string;
  serialNumber: string;
  deviceType: string;
  location: string;
  connectionType: string;
  connectionStatus: string;
  lastSeen: string;
  firmwareVersion?: string;
  ipAddress?: string;
}

interface SensorReading {
  id: number;
  deviceId: number;
  sensorType: string;
  value: string;
  unit: string;
  timestamp: string;
  location?: string;
}

export default function IoTIntegration() {
  const [selectedDevice, setSelectedDevice] = useState<IoTDevice | null>(null);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [discoveredDevices, setDiscoveredDevices] = useState<any[]>([]);
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Fetch IoT devices
  const { data: devices = [], isLoading: devicesLoading } = useQuery({
    queryKey: ["/api/iot/devices"],
  });

  // Fetch sensor readings
  const { data: readings = [] } = useQuery({
    queryKey: ["/api/iot/readings"],
  });

  // Fetch alerts
  const { data: alerts = [] } = useQuery({
    queryKey: ["/api/iot/alerts"],
  });

  // Device discovery mutation
  const discoverMutation = useMutation({
    mutationFn: async (brand: string) => {
      const response = await fetch(`/api/iot/discover/${brand}`);
      return response.json();
    },
    onSuccess: (data) => {
      setDiscoveredDevices(data);
      setIsDiscovering(false);
    },
  });

  // Register device mutation
  const registerMutation = useMutation({
    mutationFn: async (deviceData: any) => {
      return apiRequest("/api/iot/devices", "POST", deviceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/iot/devices"] });
      setDiscoveredDevices([]);
      toast({
        title: "Device Registered",
        description: "IoT device has been successfully registered and is now available for monitoring.",
        variant: "default",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to register the IoT device. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Generate sample reading mutation
  const generateSampleMutation = useMutation({
    mutationFn: async ({ deviceId, sensorType }: { deviceId: number; sensorType: string }) => {
      return apiRequest("/api/iot/generate-sample", "POST", { deviceId, sensorType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/iot/readings"] });
    },
  });

  const handleDiscoverDevices = async () => {
    if (!selectedBrand) return;
    setIsDiscovering(true);
    discoverMutation.mutate(selectedBrand);
  };

  const handleRegisterDevice = (device: any) => {
    registerMutation.mutate({
      deviceName: device.name,
      brand: selectedBrand,
      model: device.model,
      serialNumber: device.serialNumber,
      deviceType: device.deviceType,
      location: device.location,
      connectionType: device.connectionType,
      ipAddress: device.ipAddress,
      macAddress: device.macAddress,
      firmwareVersion: device.firmwareVersion,
    });
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType.toLowerCase()) {
      case 'controller': return <Cpu className="h-5 w-5" />;
      case 'sensor': return <Activity className="h-5 w-5" />;
      case 'fan': return <Wind className="h-5 w-5" />;
      case 'light': return <Lightbulb className="h-5 w-5" />;
      default: return <Router className="h-5 w-5" />;
    }
  };

  const getSensorIcon = (sensorType: string) => {
    switch (sensorType.toLowerCase()) {
      case 'temperature': return <Thermometer className="h-4 w-4" />;
      case 'humidity': return <Droplets className="h-4 w-4" />;
      case 'light': return <Lightbulb className="h-4 w-4" />;
      case 'fan_speed': return <Wind className="h-4 w-4" />;
      case 'co2': return <Wind className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800 border-green-200';
      case 'offline': return 'bg-red-100 text-red-800 border-red-200';
      case 'error': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const onlineDevices = devices.filter((d: IoTDevice) => d.connectionStatus === 'online');
  const totalReadings = readings.length;
  const activeAlerts = alerts.filter((a: any) => !a.isResolved);

  // Group readings by sensor type for charts
  const readingsByType = readings.reduce((acc: any, reading: SensorReading) => {
    if (!acc[reading.sensorType]) {
      acc[reading.sensorType] = [];
    }
    acc[reading.sensorType].push({
      ...reading,
      timestamp: new Date(reading.timestamp).toLocaleTimeString(),
      value: parseFloat(reading.value)
    });
    return acc;
  }, {});

  // Show authentication message if user is not logged in
  if (!isAuthenticated && !isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center py-16">
          <LogIn className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            You need to be logged in to access IoT device management and sensor monitoring features.
          </p>
          <div className="space-x-4">
            <Link href="/login">
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading IoT Integration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">IoT Integration</h1>
          <p className="text-gray-600 mt-1">Real-time sensor monitoring and device management</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Device
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Discover IoT Devices</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="brand">Equipment Brand</Label>
                <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select equipment brand" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trolmaster">Trolmaster</SelectItem>
                    <SelectItem value="pulse">Pulse</SelectItem>
                    <SelectItem value="ac infinity">AC Infinity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                onClick={handleDiscoverDevices} 
                disabled={!selectedBrand || isDiscovering}
                className="w-full"
              >
                {isDiscovering ? (
                  <>
                    <Search className="h-4 w-4 mr-2 animate-spin" />
                    Discovering Devices...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Discover Devices
                  </>
                )}
              </Button>

              {discoveredDevices.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Discovered Devices:</h3>
                  <div className="space-y-2">
                    {discoveredDevices.map((device, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getDeviceIcon(device.deviceType)}
                          <div>
                            <p className="font-medium">{device.name}</p>
                            <p className="text-sm text-gray-500">{device.model} • {device.location}</p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => handleRegisterDevice(device)}
                          disabled={registerMutation.isPending}
                        >
                          Register
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Connected Devices</p>
                <p className="text-2xl font-bold text-green-600">{onlineDevices.length}</p>
              </div>
              <Wifi className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Devices</p>
                <p className="text-2xl font-bold text-blue-600">{devices.length}</p>
              </div>
              <Router className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Sensor Readings</p>
                <p className="text-2xl font-bold text-purple-600">{totalReadings}</p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-orange-600">{activeAlerts.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="devices" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="devices">Devices</TabsTrigger>
          <TabsTrigger value="readings">Sensor Data</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Devices Tab */}
        <TabsContent value="devices" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Device Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {devices.length === 0 ? (
                  <div className="text-center py-8">
                    <Router className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No devices registered yet</p>
                    <p className="text-sm text-gray-500">Add your first IoT device to get started</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {devices.map((device: IoTDevice) => (
                      <Card key={device.id} className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              {getDeviceIcon(device.deviceType)}
                              <h3 className="font-medium">{device.deviceName}</h3>
                            </div>
                            <Badge className={getStatusColor(device.connectionStatus)}>
                              {device.connectionStatus === 'online' ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
                              {device.connectionStatus}
                            </Badge>
                          </div>
                          
                          <div className="space-y-2 text-sm text-gray-600">
                            <p><span className="font-medium">Brand:</span> {device.brand}</p>
                            <p><span className="font-medium">Model:</span> {device.model}</p>
                            <p><span className="font-medium">Location:</span> {device.location}</p>
                            <p><span className="font-medium">Type:</span> {device.deviceType}</p>
                            {device.ipAddress && (
                              <p><span className="font-medium">IP:</span> {device.ipAddress}</p>
                            )}
                            <p><span className="font-medium">Last Seen:</span> {new Date(device.lastSeen).toLocaleString()}</p>
                          </div>

                          <div className="mt-4 flex space-x-2">
                            <Button size="sm" variant="outline" className="flex-1">
                              <Settings className="h-3 w-3 mr-1" />
                              Configure
                            </Button>
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => generateSampleMutation.mutate({ 
                                deviceId: device.id, 
                                sensorType: 'temperature' 
                              })}
                              disabled={generateSampleMutation.isPending}
                            >
                              <Zap className="h-3 w-3 mr-1" />
                              Test
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sensor Data Tab */}
        <TabsContent value="readings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Sensor Readings</CardTitle>
            </CardHeader>
            <CardContent>
              {readings.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No sensor readings available</p>
                  <p className="text-sm text-gray-500">Readings will appear here once devices start collecting data</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sensor</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {readings.slice(0, 20).map((reading: SensorReading) => {
                      const device = devices.find((d: IoTDevice) => d.id === reading.deviceId);
                      return (
                        <TableRow key={reading.id}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {getSensorIcon(reading.sensorType)}
                              <span className="capitalize">{reading.sensorType}</span>
                            </div>
                          </TableCell>
                          <TableCell>{device?.deviceName || 'Unknown'}</TableCell>
                          <TableCell>
                            <span className="font-medium">{reading.value}</span>
                            <span className="text-gray-500 ml-1">{reading.unit}</span>
                          </TableCell>
                          <TableCell>{reading.location || device?.location}</TableCell>
                          <TableCell>{new Date(reading.timestamp).toLocaleString()}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Device Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              {alerts.length === 0 ? (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No alerts at this time</p>
                  <p className="text-sm text-gray-500">System alerts will appear here when conditions are detected</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {alerts.map((alert: any) => {
                    const device = devices.find((d: IoTDevice) => d.id === alert.deviceId);
                    return (
                      <Alert key={alert.id} className={
                        alert.severity === 'high' ? 'border-red-200 bg-red-50' :
                        alert.severity === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                        'border-blue-200 bg-blue-50'
                      }>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{alert.message}</p>
                              <p className="text-sm text-gray-600">
                                Device: {device?.deviceName} • {new Date(alert.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <Badge variant={
                              alert.severity === 'high' ? 'destructive' :
                              alert.severity === 'medium' ? 'default' :
                              'secondary'
                            }>
                              {alert.severity}
                            </Badge>
                          </div>
                        </AlertDescription>
                      </Alert>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          {Object.keys(readingsByType).length === 0 ? (
            <Card>
              <CardContent className="p-8">
                <div className="text-center">
                  <BarChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No sensor data available for analytics</p>
                  <p className="text-sm text-gray-500">Charts will appear here once sensor readings are collected</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(readingsByType).map(([sensorType, data]: [string, any]) => (
                <Card key={sensorType}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      {getSensorIcon(sensorType)}
                      <span className="capitalize">{sensorType} Trends</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={data.slice(-20)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="timestamp" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#3B82F6" 
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}