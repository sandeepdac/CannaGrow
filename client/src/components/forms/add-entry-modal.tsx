import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const entryFormSchema = z.object({
  entryType: z.string().min(1, "Entry type is required"),
  growId: z.number().min(1, "Grow is required"),
  temperature: z.number().optional(),
  humidity: z.number().optional(),
  co2Level: z.number().optional(),
  lightIntensity: z.number().optional(),
  notes: z.string().optional(),
});

type EntryFormData = z.infer<typeof entryFormSchema>;

interface AddEntryModalProps {
  grows: Array<{ id: number; name: string; room: string }>;
}

export default function AddEntryModal({ grows }: AddEntryModalProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EntryFormData>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: {
      entryType: "",
      growId: 0,
      temperature: undefined,
      humidity: undefined,
      co2Level: undefined,
      lightIntensity: undefined,
      notes: "",
    },
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: EntryFormData) => {
      if (data.entryType === "environmental") {
        return apiRequest("POST", "/api/environmental-readings", {
          growId: data.growId,
          temperature: data.temperature,
          humidity: data.humidity,
          co2Level: data.co2Level,
          lightIntensity: data.lightIntensity,
        });
      }
      // Add other entry types as needed
      throw new Error("Unsupported entry type");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({ title: "Entry added successfully" });
      setOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Failed to add entry", variant: "destructive" });
    },
  });

  const onSubmit = (data: EntryFormData) => {
    createEntryMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="cannabis-gradient text-white hover:bg-cannabis-600">
          <Plus className="w-4 h-4 mr-2" />
          Add Entry
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Entry</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="entryType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Entry Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select entry type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="environmental">Environmental Reading</SelectItem>
                      <SelectItem value="harvest">Harvest Log</SelectItem>
                      <SelectItem value="observation">Plant Observation</SelectItem>
                      <SelectItem value="lighting">Lighting Adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="growId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grow Room</FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select grow room" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {grows.map((grow) => (
                        <SelectItem key={grow.id} value={grow.id.toString()}>
                          {grow.name} - {grow.room}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.watch("entryType") === "environmental" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="temperature"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Temperature (°F)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1"
                            placeholder="72.4"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="humidity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Humidity (%)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1"
                            placeholder="65"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="co2Level"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CO2 Level (ppm)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            placeholder="1200"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lightIntensity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Light Intensity (μmol)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            placeholder="850"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Additional observations..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="cannabis-gradient text-white hover:bg-cannabis-600"
                disabled={createEntryMutation.isPending}
              >
                {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
