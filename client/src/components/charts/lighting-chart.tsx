import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

interface LightingChartProps {
  schedule?: {
    name: string;
    schedule: Array<{
      time: string;
      intensity: number;
    }>;
  };
}

export default function LightingChart({ schedule }: LightingChartProps) {
  // Default lighting schedule if none provided
  const defaultSchedule = [
    { time: "12AM", intensity: 0 },
    { time: "4AM", intensity: 0 },
    { time: "8AM", intensity: 850 },
    { time: "12PM", intensity: 850 },
    { time: "4PM", intensity: 850 },
    { time: "8PM", intensity: 0 },
  ];

  const chartData = schedule?.schedule || defaultSchedule;

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-900">
            Lighting Schedule
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-cannabis-500 hover:text-cannabis-600">
            <Edit className="w-4 h-4 mr-1" />
            Edit Schedule
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar 
                dataKey="intensity" 
                fill="#F59E0B" 
                name="Light Intensity (μmol)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
