import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface RecentHarvestsProps {
  harvests: Array<{
    id: number;
    strain: string;
    harvestDate: string;
    dryWeight: string;
    quality: string;
  }>;
}

export default function RecentHarvests({ harvests }: RecentHarvestsProps) {
  const getQualityColor = (quality: string) => {
    switch (quality?.toLowerCase()) {
      case 'premium':
        return 'bg-green-100 text-green-800';
      case 'good':
        return 'bg-yellow-100 text-yellow-800';
      case 'fair':
        return 'bg-orange-100 text-orange-800';
      case 'poor':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-900">Recent Harvests</CardTitle>
          <Button variant="ghost" size="sm" className="text-cannabis-500 hover:text-cannabis-600">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {harvests.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No harvests recorded yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {harvests.map((harvest) => (
              <div key={harvest.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{harvest.strain}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(harvest.harvestDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{harvest.dryWeight} lbs</p>
                  <Badge className={getQualityColor(harvest.quality)}>
                    {harvest.quality}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
