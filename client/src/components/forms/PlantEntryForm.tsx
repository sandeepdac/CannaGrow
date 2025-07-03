import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CalendarIcon, Leaf, AlertCircle, CheckCircle2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Plant Entry Form Schema
const plantEntrySchema = z.object({
  batchId: z.number().min(1, "Batch selection is required"),
  plantId: z.string().min(1, "Plant ID is required"),
  plantPosition: z.string().optional(),
  strain: z.string().min(1, "Strain is required"),
  plantType: z.enum(["Cannabis Indica", "Cannabis Sativa", "Cannabis Hybrid"]),
  facility: z.string().min(1, "Facility is required"),
  room: z.string().min(1, "Room is required"),
  plantedDate: z.date(),
  expectedHarvestDate: z.date().optional(),
  heightCm: z.number().min(0).max(500).optional(),
  initialHealthStatus: z.enum(["Excellent", "Good", "Fair", "Poor", "Critical"]).default("Good"),
  notes: z.string().optional(),
});

type PlantEntryFormData = z.infer<typeof plantEntrySchema>;

interface PlantEntryFormProps {
  onClose?: () => void;
}

export function PlantEntryForm({ onClose }: PlantEntryFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch harvest batches for dropdown
  const { data: harvestBatches, isLoading: isBatchesLoading } = useQuery({
    queryKey: ["/api/harvest-batches"],
  });

  const form = useForm<PlantEntryFormData>({
    resolver: zodResolver(plantEntrySchema),
    defaultValues: {
      plantId: "",
      plantPosition: "",
      strain: "",
      plantType: "Cannabis Hybrid",
      facility: "",
      room: "",
      plantedDate: new Date(),
      initialHealthStatus: "Good",
      notes: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: PlantEntryFormData) => {
      const plantData = {
        batchId: data.batchId,
        plantId: data.plantId,
        plantPosition: data.plantPosition,
        strain: data.strain,
        plantType: data.plantType,
        facility: data.facility,
        room: data.room,
        plantedDate: data.plantedDate,
        expectedHarvestDate: data.expectedHarvestDate,
        heightCm: data.heightCm,
        initialHealthStatus: data.initialHealthStatus,
        notes: data.notes,
      };

      return await apiRequest("/api/harvest-plants", "POST", plantData);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Plant entry created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/harvest-plants"] });
      form.reset();
      onClose?.();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create plant entry",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: PlantEntryFormData) => {
    setIsSubmitting(true);
    try {
      await mutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const facilities = [
    "Facility A",
    "Facility B", 
    "Facility C",
    "Greenhouse 1",
    "Greenhouse 2",
    "Indoor Lab",
  ];

  const rooms = [
    "Flower Room 1",
    "Flower Room 2", 
    "Veg Room 1",
    "Veg Room 2",
    "Seedling Room",
    "Clone Room",
    "Drying Room",
  ];

  const strains = [
    "Purple Haze",
    "Blue Dream",
    "OG Kush",
    "Wedding Cake",
    "Gorilla Glue #4",
    "Girl Scout Cookies",
    "White Widow",
    "Sour Diesel",
    "Northern Lights",
    "Granddaddy Purple",
  ];

  if (isBatchesLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-xl font-semibold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
          <Leaf className="h-6 w-6 text-green-600" />
          Register New Plant
        </DialogTitle>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-green-700">Plant Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Batch Selection */}
            <div className="space-y-2">
              <Label htmlFor="batchId" className="text-sm font-medium text-gray-700">
                Harvest Batch *
              </Label>
              <Select
                value={form.watch("batchId")?.toString() || ""}
                onValueChange={(value) => form.setValue("batchId", parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select harvest batch" />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(harvestBatches) && harvestBatches.map((batch: any) => (
                    <SelectItem key={batch.id} value={batch.id.toString()}>
                      {batch.batchId} - {batch.strain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.batchId && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {form.formState.errors.batchId.message}
                </p>
              )}
            </div>

            {/* Plant ID */}
            <div className="space-y-2">
              <Label htmlFor="plantId" className="text-sm font-medium text-gray-700">
                Plant ID / METRC Tag *
              </Label>
              <Input
                id="plantId"
                placeholder="e.g., PLT-001, 1A4060300002EE1000000123"
                {...form.register("plantId")}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
              {form.formState.errors.plantId && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {form.formState.errors.plantId.message}
                </p>
              )}
            </div>

            {/* Plant Position */}
            <div className="space-y-2">
              <Label htmlFor="plantPosition" className="text-sm font-medium text-gray-700">
                Plant Position (Optional)
              </Label>
              <Input
                id="plantPosition"
                placeholder="e.g., Row 1, Slot 5"
                {...form.register("plantPosition")}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>

            {/* Strain */}
            <div className="space-y-2">
              <Label htmlFor="strain" className="text-sm font-medium text-gray-700">
                Strain *
              </Label>
              <Select
                value={form.watch("strain") || ""}
                onValueChange={(value) => form.setValue("strain", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select strain" />
                </SelectTrigger>
                <SelectContent>
                  {strains.map((strain) => (
                    <SelectItem key={strain} value={strain}>
                      {strain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.strain && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {form.formState.errors.strain.message}
                </p>
              )}
            </div>

            {/* Plant Type */}
            <div className="space-y-2">
              <Label htmlFor="plantType" className="text-sm font-medium text-gray-700">
                Plant Type *
              </Label>
              <Select
                value={form.watch("plantType") || ""}
                onValueChange={(value) => form.setValue("plantType", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select plant type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cannabis Indica">Cannabis Indica</SelectItem>
                  <SelectItem value="Cannabis Sativa">Cannabis Sativa</SelectItem>
                  <SelectItem value="Cannabis Hybrid">Cannabis Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-green-700">Location & Environment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Facility */}
            <div className="space-y-2">
              <Label htmlFor="facility" className="text-sm font-medium text-gray-700">
                Facility *
              </Label>
              <Select
                value={form.watch("facility") || ""}
                onValueChange={(value) => form.setValue("facility", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select facility" />
                </SelectTrigger>
                <SelectContent>
                  {facilities.map((facility) => (
                    <SelectItem key={facility} value={facility}>
                      {facility}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.facility && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {form.formState.errors.facility.message}
                </p>
              )}
            </div>

            {/* Room */}
            <div className="space-y-2">
              <Label htmlFor="room" className="text-sm font-medium text-gray-700">
                Room *
              </Label>
              <Select
                value={form.watch("room") || ""}
                onValueChange={(value) => form.setValue("room", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map((room) => (
                    <SelectItem key={room} value={room}>
                      {room}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.room && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {form.formState.errors.room.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-green-700">Growth Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Planted Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Planted Date *
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !form.watch("plantedDate") && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.watch("plantedDate") ? (
                      format(form.watch("plantedDate"), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={form.watch("plantedDate")}
                    onSelect={(date) => form.setValue("plantedDate", date!)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Expected Harvest Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Expected Harvest Date (Optional)
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !form.watch("expectedHarvestDate") && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.watch("expectedHarvestDate") ? (
                      format(new Date(form.watch("expectedHarvestDate")!), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={form.watch("expectedHarvestDate")}
                    onSelect={(date) => form.setValue("expectedHarvestDate", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Initial Height */}
            <div className="space-y-2">
              <Label htmlFor="heightCm" className="text-sm font-medium text-gray-700">
                Initial Height (cm)
              </Label>
              <Input
                id="heightCm"
                type="number"
                placeholder="e.g., 15"
                {...form.register("heightCm", {
                  valueAsNumber: true,
                  setValueAs: (value) => value === "" ? undefined : Number(value),
                })}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
              {form.formState.errors.heightCm && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {form.formState.errors.heightCm.message}
                </p>
              )}
            </div>

            {/* Initial Health Status */}
            <div className="space-y-2">
              <Label htmlFor="initialHealthStatus" className="text-sm font-medium text-gray-700">
                Initial Health Status
              </Label>
              <Select
                value={form.watch("initialHealthStatus") || ""}
                onValueChange={(value) => form.setValue("initialHealthStatus", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select health status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Excellent">Excellent</SelectItem>
                  <SelectItem value="Good">Good</SelectItem>
                  <SelectItem value="Fair">Fair</SelectItem>
                  <SelectItem value="Poor">Poor</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
                Notes (Optional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Additional notes about the plant..."
                rows={3}
                {...form.register("notes")}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-4 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Register Plant
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}