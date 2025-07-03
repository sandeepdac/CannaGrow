import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Package, Loader2 } from "lucide-react";

const harvestBatchSchema = z.object({
  batchName: z.string().min(1, "Batch name is required"),
  strain: z.string().min(1, "Strain is required"),
  harvestDate: z.string().min(1, "Harvest date is required"),
  facility: z.string().min(1, "Facility is required"),
  room: z.string().min(1, "Room is required"),
  totalPlants: z.coerce.number().min(1, "Total plants must be at least 1"),
  wetWeight: z.coerce.number().min(0, "Wet weight must be positive"),
  dryWeight: z.coerce.number().min(0, "Dry weight must be positive").optional(),
  qualityGrade: z.enum(["A+", "A", "B+", "B", "C"]),
  thcContent: z.coerce.number().min(0).max(50, "THC must be between 0-50%").optional(),
  cbdContent: z.coerce.number().min(0).max(50, "CBD must be between 0-50%").optional(),
  notes: z.string().optional(),
});

type HarvestBatchData = z.infer<typeof harvestBatchSchema>;

interface HarvestBatchFormProps {
  children?: React.ReactNode;
}

export function HarvestBatchForm({ children }: HarvestBatchFormProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<HarvestBatchData>({
    resolver: zodResolver(harvestBatchSchema),
    defaultValues: {
      batchName: "",
      strain: "",
      harvestDate: new Date().toISOString().split('T')[0],
      facility: "",
      room: "",
      totalPlants: 1,
      wetWeight: 0,
      dryWeight: 0,
      qualityGrade: "A",
      thcContent: 0,
      cbdContent: 0,
      notes: "",
    },
  });

  const createHarvestMutation = useMutation({
    mutationFn: async (data: HarvestBatchData) => {
      const response = await apiRequest("POST", "/api/harvest-batches", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/harvest-batches"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({
        title: "Success",
        description: "Harvest batch created successfully",
      });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create harvest batch",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HarvestBatchData) => {
    createHarvestMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Package className="h-4 w-4 mr-2" />
            New Harvest
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-emerald-800">
            Create Harvest Batch
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="batchName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., OG-2024-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="strain"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Strain</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., OG Kush" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="harvestDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Harvest Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="facility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Facility</FormLabel>
                    <FormControl>
                      <Input placeholder="Main Facility" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="room"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room</FormLabel>
                    <FormControl>
                      <Input placeholder="Room A1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="totalPlants"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Plants</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="12" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="wetWeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wet Weight (lbs)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="25.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dryWeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dry Weight (lbs)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="5.2" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="qualityGrade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quality Grade</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="A+">A+ (Premium)</SelectItem>
                        <SelectItem value="A">A (High)</SelectItem>
                        <SelectItem value="B+">B+ (Good)</SelectItem>
                        <SelectItem value="B">B (Fair)</SelectItem>
                        <SelectItem value="C">C (Low)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="thcContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>THC Content (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="22.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cbdContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CBD Content (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="1.2" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Additional notes about this harvest batch..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700"
                disabled={createHarvestMutation.isPending}
              >
                {createHarvestMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Create Harvest
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}