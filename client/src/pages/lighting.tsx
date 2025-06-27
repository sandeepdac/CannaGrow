import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Lighting() {
  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lighting Control</h1>
          <p className="text-sm text-gray-600">Manage lighting schedules and intensity</p>
        </div>
      </header>

      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Lighting Control</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Lighting control features coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
