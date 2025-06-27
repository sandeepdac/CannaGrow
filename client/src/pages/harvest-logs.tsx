import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HarvestLogs() {
  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Harvest Logs</h1>
          <p className="text-sm text-gray-600">Record and track harvest data</p>
        </div>
      </header>

      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Harvest Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Harvest logging features coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
