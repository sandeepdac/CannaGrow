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
import { Thermometer, Loader2 } from "lucide-react";

const environmentalReadingSchema = z.object({
  growId: z.coerce.number().min(1, "Please select a grow"),
  temperature: z.coerce.number().min(0).max(150, "Temperature must be between 0-150°F"),
  humidity: z.coerce.number().min(0).max(100, "Humidity must be between 0-100%"),
  co2Level: z.coerce.number().min(0).max(5000, "CO2 must be between 0-5000 ppm"),
  lightIntensity: z.coerce.number().min(0).max(2000, "Light intensity must be between 0-2000 PPFD"),
  phLevel: z.coerce.number().min(0).max(14, "pH must be between 0-14").optional(),
  airflow: z.coerce.number().min(0).max(100, "Airflow must be between 0-100%").optional(),
  timestamp: z.string().min(1, "Timestamp is required"),
});

type EnvironmentalReadingData = z.infer<typeof environmentalReadingSchema>;

interface EnvironmentalReadingFormProps {
  children?: React.ReactNode;
}

export function EnvironmentalReadingForm({ children }: EnvironmentalReadingFormProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch active grows for the dropdown
  const { data: grows = [] } = useQuery({
    queryKey: ["/api/grows"],
    enabled: open,
  });

  const form = useForm<EnvironmentalReadingData>({
    resolver: zodResolver(environmentalReadingSchema),
    defaultValues: {
      growId: 0,
      temperature: 75,
      humidity: 60,
      co2Level: 1000,
      lightIntensity: 800,
      phLevel: 6.5,
      airflow: 50,
      timestamp: new Date().toISOString().slice(0, 16),
    },
  });

  const createReadingMutation = useMutation({
    mutationFn: async (data: EnvironmentalReadingData) => {
      const response = await apiRequest("POST", "/api/environmental-readings", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/environmental-readings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/environmental-chart"] });
      toast({
        title: "Success",
        description: "Environmental reading recorded successfully",
      });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record environmental reading",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EnvironmentalReadingData) => {
    createReadingMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Thermometer className="h-4 w-4 mr-2" />
            Add Reading
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-emerald-800">
            Record Environmental Reading
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="growId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grow</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select grow" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {grows.map((grow: any) => (
                          <SelectItem key={grow.id} value={grow.id.toString()}>
                            {grow.name} - {grow.strain}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timestamp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date & Time</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temperature (°F)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="75.0" {...field} />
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
                      <Input type="number" step="0.1" placeholder="60.0" {...field} />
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
                      <Input type="number" placeholder="1000" {...field} />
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
                    <FormLabel>Light Intensity (PPFD)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="800" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>pH Level (Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="6.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="airflow"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Airflow (% Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                disabled={createReadingMutation.isPending}
              >
                {createReadingMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Record Reading
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}