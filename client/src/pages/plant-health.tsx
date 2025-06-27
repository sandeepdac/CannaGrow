import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PlantHealth() {
  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Plant Health</h1>
          <p className="text-sm text-gray-600">Monitor plant health and growth</p>
        </div>
      </header>

      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Plant Health Monitor</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Plant health monitoring features coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
