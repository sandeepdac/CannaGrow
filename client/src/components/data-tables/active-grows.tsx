import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

interface ActiveGrowsProps {
  grows: Array<{
    id: number;
    name: string;
    strain: string;
    stage: string;
    plantCount: number;
    expectedHarvestDate: string | null;
    room: string;
  }>;
}

export default function ActiveGrows({ grows }: ActiveGrowsProps) {
  const getStageColor = (stage: string) => {
    switch (stage?.toLowerCase()) {
      case 'seedling':
        return 'bg-yellow-100 text-yellow-800';
      case 'vegetative':
      case 'veg':
        return 'bg-blue-100 text-blue-800';
      case 'flowering':
      case 'flower':
        return 'bg-green-100 text-green-800';
      case 'harvest':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageWeek = (stage: string) => {
    // This would normally be calculated based on the start date and current date
    // For now, using a simple mapping
    const weekMapping: { [key: string]: string } = {
      'seedling': 'Week 1-2',
      'vegetative': 'Week 3-8',
      'flowering': 'Week 6-12',
      'harvest': 'Ready'
    };
    return weekMapping[stage?.toLowerCase()] || 'Week ?';
  };

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-900">Active Grows</CardTitle>
          <Button variant="ghost" size="sm" className="text-cannabis-500 hover:text-cannabis-600">
            <Plus className="w-4 h-4 mr-1" />
            New Grow
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {grows.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No active grows</p>
          </div>
        ) : (
          <div className="space-y-4">
            {grows.map((grow) => (
              <div key={grow.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900">{grow.name}</h4>
                  <Badge className={getStageColor(grow.stage)}>
                    {getStageWeek(grow.stage)}
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 mb-2">Strain: {grow.strain}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{grow.plantCount} plants</span>
                  <span>
                    {grow.expectedHarvestDate 
                      ? `Est. harvest: ${new Date(grow.expectedHarvestDate).toLocaleDateString()}`
                      : 'No harvest date set'
                    }
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
