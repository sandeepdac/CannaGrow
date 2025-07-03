import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Lightbulb, Loader2, Plus, X } from "lucide-react";

const lightingScheduleSchema = z.object({
  name: z.string().min(1, "Schedule name is required"),
  growRoom: z.string().min(1, "Grow room is required"),
  isActive: z.boolean().default(true),
  schedule: z.array(z.object({
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    intensity: z.coerce.number().min(0).max(100, "Intensity must be between 0-100%"),
  })).min(1, "At least one schedule period is required"),
});

type LightingScheduleData = z.infer<typeof lightingScheduleSchema>;

interface LightingScheduleFormProps {
  children?: React.ReactNode;
}

export function LightingScheduleForm({ children }: LightingScheduleFormProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LightingScheduleData>({
    resolver: zodResolver(lightingScheduleSchema),
    defaultValues: {
      name: "",
      growRoom: "",
      isActive: true,
      schedule: [
        { startTime: "06:00", endTime: "20:00", intensity: 80 },
      ],
    },
  });

  const createScheduleMutation = useMutation({
    mutationFn: async (data: LightingScheduleData) => {
      const response = await apiRequest("POST", "/api/lighting-schedules", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lighting-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({
        title: "Success",
        description: "Lighting schedule created successfully",
      });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create lighting schedule",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LightingScheduleData) => {
    createScheduleMutation.mutate(data);
  };

  const addSchedulePeriod = () => {
    const currentSchedule = form.getValues("schedule");
    form.setValue("schedule", [
      ...currentSchedule,
      { startTime: "06:00", endTime: "20:00", intensity: 80 },
    ]);
  };

  const removeSchedulePeriod = (index: number) => {
    const currentSchedule = form.getValues("schedule");
    if (currentSchedule.length > 1) {
      form.setValue("schedule", currentSchedule.filter((_, i) => i !== index));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Lightbulb className="h-4 w-4 mr-2" />
            New Schedule
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-emerald-800">
            Create Lighting Schedule
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Schedule Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Vegetative 18/6" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="growRoom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grow Room</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Room A1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={(value) => field.onChange(value === "true")} value={field.value ? "true" : "false"}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base font-medium">Schedule Periods</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSchedulePeriod}
                  className="text-emerald-600 border-emerald-600 hover:bg-emerald-50"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Period
                </Button>
              </div>

              {form.watch("schedule").map((_, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 items-end p-4 border rounded-lg bg-gray-50">
                  <FormField
                    control={form.control}
                    name={`schedule.${index}.startTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">Start Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`schedule.${index}.endTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">End Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`schedule.${index}.intensity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">Intensity (%)</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" max="100" placeholder="80" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end">
                    {form.watch("schedule").length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeSchedulePeriod(index)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">Common Light Schedules:</h4>
              <div className="text-sm text-blue-700 space-y-1">
                <div><strong>Vegetative:</strong> 18 hours on / 6 hours off (18/6)</div>
                <div><strong>Flowering:</strong> 12 hours on / 12 hours off (12/12)</div>
                <div><strong>Seedling:</strong> 16-20 hours on / 4-8 hours off</div>
              </div>
            </div>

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
                disabled={createScheduleMutation.isPending}
              >
                {createScheduleMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Create Schedule
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}