import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertComplianceIntegrationSchema } from "@shared/schema";
import * as z from "zod";
import { 
  Settings, RefreshCw as Sync, CheckCircle2, XCircle, AlertTriangle, 
  Database, FileText, Search, Plus, MoreHorizontal, 
  Activity, Clock, TrendingUp, Shield
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type ComplianceIntegration = {
  id: number;
  userId: number;
  provider: string;
  facilityLicense: string;
  apiKey?: string;
  apiSecret?: string;
  baseUrl?: string;
  isActive: boolean;
  lastSyncAt?: Date;
  syncStatus?: string;
  syncError?: string;
  createdAt: Date;
  updatedAt?: Date;
};

type TrackAndTrace = {
  id: number;
  userId: number;
  integrationId: number;
  externalId: string;
  tagNumber: string;
  itemType: string;
  status: string;
  location: string;
  strain?: string;
  weight: number;
  weightUnit: string;
  lastLocationUpdate: Date;
  complianceData: any;
  syncStatus: string;
  createdAt: Date;
  updatedAt: Date;
};

type DiscrepancyReport = {
  id: number;
  userId: number;
  reportType: string;
  severity: string;
  title: string;
  description: string;
  internalData: any;
  externalData?: any;
  suggestedActions: string[];
  status: string;
  createdAt: Date;
  updatedAt?: Date;
};

const formSchema = insertComplianceIntegrationSchema.extend({
  userId: z.number().optional()
});

export default function CompliancePage() {
  const { toast } = useToast();
  const [selectedIntegration, setSelectedIntegration] = useState<number | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      provider: "",
      facilityLicense: "",
      apiKey: "",
      apiSecret: "",
      baseUrl: "",
      isActive: true
    },
  });

  // Fetch compliance integrations
  const { data: integrations = [], isLoading: integrationsLoading } = useQuery<ComplianceIntegration[]>({
    queryKey: ["/api/compliance/integrations"],
  });

  // Fetch track and trace records
  const { data: trackAndTrace = [], isLoading: trackAndTraceLoading } = useQuery<TrackAndTrace[]>({
    queryKey: ["/api/compliance/track-and-trace"],
    enabled: selectedIntegration !== null,
  });

  // Fetch discrepancy reports
  const { data: discrepancyReports = [], isLoading: discrepancyLoading } = useQuery<DiscrepancyReport[]>({
    queryKey: ["/api/compliance/discrepancy-reports"],
  });

  // Fetch sync history
  const { data: syncHistory = [] } = useQuery({
    queryKey: ["/api/compliance/sync-history"],
  });

  // Create integration mutation
  const createIntegrationMutation = useMutation({
    mutationFn: (data: z.infer<typeof formSchema>) =>
      apiRequest("/api/compliance/integrations", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/integrations"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Integration created",
        description: "Compliance integration has been set up successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create integration",
      });
    },
  });

  // Sync integration mutation
  const syncIntegrationMutation = useMutation({
    mutationFn: (integrationId: number) =>
      apiRequest(`/api/compliance/integrations/${integrationId}/sync`, {
        method: "POST",
      }),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/integrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/track-and-trace"] });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/sync-history"] });
      toast({
        title: "Sync completed",
        description: `Synced ${data.recordsSynced} records successfully.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Sync failed",
        description: error.message || "Failed to sync with compliance system",
      });
    },
  });

  // Detect discrepancies mutation
  const detectDiscrepanciesMutation = useMutation({
    mutationFn: () =>
      apiRequest("/api/compliance/detect-discrepancies", {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/discrepancy-reports"] });
      toast({
        title: "Discrepancy detection completed",
        description: "New discrepancy reports have been generated.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Detection failed",
        description: error.message || "Failed to detect discrepancies",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createIntegrationMutation.mutate(data);
  };

  const handleSync = (integrationId: number) => {
    syncIntegrationMutation.mutate(integrationId);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'success':
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'error':
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>;
      case 'running':
        return <Badge className="bg-blue-100 text-blue-800">Syncing</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge className="bg-red-100 text-red-800">High</Badge>;
      case 'medium':
        return <Badge className="bg-orange-100 text-orange-800">Medium</Badge>;
      case 'low':
        return <Badge className="bg-yellow-100 text-yellow-800">Low</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-green-900">Compliance Integration</h1>
          <p className="text-green-700 mt-2">
            Manage compliance integrations with Metrc, BioTrack, Canix, and track-and-trace systems
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => detectDiscrepanciesMutation.mutate()}
            disabled={detectDiscrepanciesMutation.isPending}
            variant="outline"
          >
            <Search className="h-4 w-4 mr-2" />
            Detect Issues
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Integration
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create Compliance Integration</DialogTitle>
                <DialogDescription>
                  Set up a new integration with your compliance tracking system.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="provider"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Provider</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select provider" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="metrc">Metrc</SelectItem>
                            <SelectItem value="biotrack">BioTrack</SelectItem>
                            <SelectItem value="canix">Canix</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="facilityLicense"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Facility License</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter facility license number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="apiKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>API Key</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Enter API key" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="apiSecret"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>API Secret (Optional)</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Enter API secret" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="baseUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Base URL (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="https://api.provider.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Active</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Enable automatic syncing for this integration
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createIntegrationMutation.isPending}
                    >
                      {createIntegrationMutation.isPending ? "Creating..." : "Create"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="integrations" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="tracking">Track & Trace</TabsTrigger>
          <TabsTrigger value="discrepancies">Discrepancies</TabsTrigger>
          <TabsTrigger value="history">Sync History</TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {integrations.map((integration) => (
              <Card key={integration.id} className="border-green-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium capitalize">
                    {integration.provider}
                  </CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleSync(integration.id)}>
                        <Sync className="h-4 w-4 mr-2" />
                        Sync Now
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Status</span>
                      {getStatusBadge(integration.syncStatus)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">License</span>
                      <span className="text-sm font-mono">{integration.facilityLicense}</span>
                    </div>
                    {integration.lastSyncAt && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Last Sync</span>
                        <span className="text-sm">{format(new Date(integration.lastSyncAt), 'MMM d, h:mm a')}</span>
                      </div>
                    )}
                    <Button 
                      className="w-full mt-3" 
                      size="sm"
                      onClick={() => handleSync(integration.id)}
                      disabled={syncIntegrationMutation.isPending}
                    >
                      <Sync className="h-4 w-4 mr-2" />
                      Sync Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {integrations.length === 0 && !integrationsLoading && (
            <Card className="border-green-200">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Database className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No integrations yet</h3>
                <p className="text-gray-600 text-center mb-4">
                  Connect your compliance tracking system to start monitoring track-and-trace data.
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Integration
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="tracking" className="space-y-4">
          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Track & Trace Records
              </CardTitle>
              <CardDescription>
                Real-time plant and package tracking data from compliance systems
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trackAndTrace.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tag Number</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Strain</TableHead>
                      <TableHead>Weight</TableHead>
                      <TableHead>Sync Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trackAndTrace.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-mono">{record.tagNumber}</TableCell>
                        <TableCell className="capitalize">{record.itemType}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {record.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{record.location}</TableCell>
                        <TableCell>{record.strain || 'N/A'}</TableCell>
                        <TableCell>
                          {record.weight} {record.weightUnit}
                        </TableCell>
                        <TableCell>{getStatusBadge(record.syncStatus)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tracking data</h3>
                  <p className="text-gray-600">
                    Track and trace records will appear here once you sync with your compliance system.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discrepancies" className="space-y-4">
          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Discrepancy Reports
              </CardTitle>
              <CardDescription>
                Automated detection of compliance issues and data inconsistencies
              </CardDescription>
            </CardHeader>
            <CardContent>
              {discrepancyReports.length > 0 ? (
                <div className="space-y-4">
                  {discrepancyReports.map((report) => (
                    <div key={report.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{report.title}</h4>
                            {getSeverityBadge(report.severity)}
                          </div>
                          <p className="text-gray-600 text-sm mb-3">{report.description}</p>
                          {report.suggestedActions.length > 0 && (
                            <div>
                              <p className="text-sm font-medium mb-1">Suggested Actions:</p>
                              <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                                {report.suggestedActions.map((action, index) => (
                                  <li key={index}>{action}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">
                          {format(new Date(report.createdAt), 'MMM d, h:mm a')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No discrepancies found</h3>
                  <p className="text-gray-600">
                    Your compliance data appears to be in good shape. Run detection to check for new issues.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Sync History
              </CardTitle>
              <CardDescription>
                Complete history of all compliance system synchronizations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {syncHistory.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Records</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Started</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {syncHistory.map((sync: any) => (
                      <TableRow key={sync.id}>
                        <TableCell className="capitalize">{sync.provider || 'Unknown'}</TableCell>
                        <TableCell className="capitalize">{sync.syncType}</TableCell>
                        <TableCell>{getStatusBadge(sync.status)}</TableCell>
                        <TableCell>
                          {sync.recordsSuccessful || 0} / {sync.recordsProcessed || 0}
                        </TableCell>
                        <TableCell>
                          {sync.completedAt && sync.startedAt 
                            ? `${Math.round((new Date(sync.completedAt).getTime() - new Date(sync.startedAt).getTime()) / 1000)}s`
                            : 'N/A'
                          }
                        </TableCell>
                        <TableCell>
                          {format(new Date(sync.startedAt), 'MMM d, h:mm a')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No sync history</h3>
                  <p className="text-gray-600">
                    Sync history will appear here once you start synchronizing with compliance systems.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}