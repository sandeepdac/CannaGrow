import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Lightbulb, Clock, Zap, Sun, Moon, Plus, Edit, Power, Settings, Upload, Wifi } from "lucide-react";
import { LightingScheduleForm } from "@/components/forms/LightingScheduleForm";
import { ImportDialog } from "@/components/import";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export default function Lighting() {
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [viewMode, setViewMode] = useState("schedules");

  const { data: summary } = useQuery({
    queryKey: ["/api/dashboard/summary"],
  });

  const { data: facilityRooms = [] } = useQuery({
    queryKey: ["/api/facility/rooms"],
  });

  const { data: facilityGrows = [] } = useQuery({
    queryKey: ["/api/facility/grows"],
  });

  const { data: allSchedules = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/lighting-schedules/all"],
  });

  const getScheduleTypeColor = (name: string) => {
    if (name.includes("12/12") || name.includes("Flower")) {
      return 'bg-purple-100 text-purple-800 border-purple-200';
    } else if (name.includes("18/6") || name.includes("Veg")) {
      return 'bg-green-100 text-green-800 border-green-200';
    } else if (name.includes("24/0") || name.includes("20/4") || name.includes("Clone") || name.includes("Seed")) {
      return 'bg-blue-100 text-blue-800 border-blue-200';
    }
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getScheduleIcon = (name: string) => {
    if (name.includes("12/12") || name.includes("Flower")) {
      return <Moon className="w-4 h-4" />;
    } else if (name.includes("18/6") || name.includes("Veg")) {
      return <Sun className="w-4 h-4" />;
    } else if (name.includes("24/0") || name.includes("20/4")) {
      return <Lightbulb className="w-4 h-4" />;
    }
    return <Clock className="w-4 h-4" />;
  };

  // Calculate lighting analytics
  const calculateLightingAnalytics = () => {
    if (!allSchedules.length) return null;

    const activeSchedules = allSchedules.filter(s => s.isActive);
    const totalPowerConsumption = allSchedules.reduce((sum, schedule) => {
      // Handle different schedule formats - some might be strings like "12/12", others arrays
      let avgIntensity = 50; // Default intensity
      if (typeof schedule.schedule === 'string') {
        // For string schedules like "12/12", estimate based on type
        avgIntensity = schedule.schedule.includes('12/12') ? 60 : 40;
      } else if (Array.isArray(schedule.schedule)) {
        avgIntensity = schedule.schedule.length > 0 ? 
          schedule.schedule.reduce((avg: number, point: any) => avg + (point.intensity || 50), 0) / schedule.schedule.length : 50;
      }
      return sum + (avgIntensity * 0.5); // Estimate watts per μmol
    }, 0);

    const scheduleTypes = allSchedules.reduce((acc: any, schedule) => {
      let type = 'Other';
      if (schedule.name.includes("12/12")) type = 'Flowering (12/12)';
      else if (schedule.name.includes("18/6")) type = 'Vegetative (18/6)';
      else if (schedule.name.includes("24/0")) type = 'Continuous (24/0)';
      else if (schedule.name.includes("20/4")) type = 'Clone/Seed (20/4)';
      
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const dailyLightHours = allSchedules.map(schedule => {
      // Calculate hours based on schedule format
      let onHours = 12; // Default hours
      if (typeof schedule.schedule === 'string') {
        const match = schedule.schedule.match(/(\d+)\/(\d+)/);
        if (match) {
          onHours = parseInt(match[1]);
        }
      } else if (Array.isArray(schedule.schedule)) {
        onHours = schedule.schedule.filter((point: any) => point.intensity > 0).length * 2; // Assuming 2-hour intervals
      }
      
      return {
        room: schedule.room || `Room ${schedule.id}`,
        growName: schedule.growName || schedule.name,
        hours: onHours,
        avgIntensity: (() => {
          if (typeof schedule.schedule === 'string') {
            return schedule.schedule.includes('12/12') ? 60 : 40;
          } else if (Array.isArray(schedule.schedule) && schedule.schedule.length > 0) {
            return schedule.schedule.reduce((avg: number, point: any) => avg + (point.intensity || 50), 0) / schedule.schedule.length;
          }
          return 50;
        })()
      };
    });

    return {
      totalSchedules: allSchedules.length,
      activeSchedules: activeSchedules.length,
      totalPowerConsumption: totalPowerConsumption.toFixed(0),
      scheduleTypeDistribution: Object.entries(scheduleTypes).map(([type, count]) => ({
        type,
        count,
        percentage: ((count as number / allSchedules.length) * 100).toFixed(1)
      })),
      dailyLightHours
    };
  };

  const analytics = allSchedules.length > 0 ? calculateLightingAnalytics() : null;

  // Filter schedules by selected room
  const filteredSchedules = selectedRoom === "all" 
    ? allSchedules 
    : allSchedules.filter(schedule => schedule.room === selectedRoom);

  // Use facility rooms for consistency across all modules
  const rooms = facilityRooms;

  if (isLoading) {
    return (
      <>
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lighting Control</h1>
            <p className="text-sm text-gray-600">Manage lighting schedules and automation</p>
          </div>
        </header>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cannabis-500"></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lighting Control</h1>
            <p className="text-sm text-gray-600">Manage lighting schedules and automation</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={selectedRoom} onValueChange={setSelectedRoom}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Rooms</SelectItem>
                {rooms.map((room) => (
                  <SelectItem key={room} value={room}>{room}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={viewMode} onValueChange={setViewMode}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="schedules">Schedules</SelectItem>
                <SelectItem value="analytics">Analytics</SelectItem>
                <SelectItem value="control">Manual Control</SelectItem>
              </SelectContent>
            </Select>
            <ImportDialog
              importType="lighting-schedules"
              trigger={
                <Button variant="outline" className="border-yellow-600 text-yellow-600 hover:bg-yellow-50">
                  <Upload className="w-4 h-4 mr-2" />
                  Import
                </Button>
              }
            />
            <Button 
              variant="outline" 
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
              onClick={() => window.location.href = '/iot-integration'}
            >
              <Wifi className="w-4 h-4 mr-2" />
              IoT Sensors
            </Button>
            <LightingScheduleForm>
              <Button className="cannabis-gradient text-white">
                <Plus className="w-4 h-4 mr-2" />
                New Schedule
              </Button>
            </LightingScheduleForm>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Lighting Overview Metrics */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Lightbulb className="h-8 w-8 text-yellow-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Active Schedules</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics?.activeSchedules || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Zap className="h-8 w-8 text-orange-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Est. Power Usage</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics?.totalPowerConsumption || 0}W</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-blue-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Avg Daily Hours</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analytics?.dailyLightHours?.length ? 
                        (analytics.dailyLightHours.reduce((sum, room) => sum + room.hours, 0) / analytics.dailyLightHours.length).toFixed(1) 
                        : "0"}h
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Settings className="h-8 w-8 text-green-500" />
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">Total Schedules</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics?.totalSchedules || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {viewMode === "schedules" && (
          <>
            {/* Active Lighting Schedules */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredSchedules.map((schedule) => (
                <Card key={schedule.id} className="shadow-sm border border-gray-200">
                  <CardHeader className="border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-medium text-gray-900 flex items-center">
                          {getScheduleIcon(schedule.name)}
                          <span className="ml-2">{schedule.name}</span>
                        </CardTitle>
                        <p className="text-sm text-gray-600">{schedule.growName} - {schedule.room}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getScheduleTypeColor(schedule.name)}>
                          {schedule.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Switch checked={schedule.isActive} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={Array.isArray(schedule.schedule) ? schedule.schedule : []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="time" />
                          <YAxis />
                          <Tooltip />
                          <Bar 
                            dataKey="intensity" 
                            fill="#F59E0B" 
                            name="Light Intensity (μmol)"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-xs text-gray-500">Peak Intensity</p>
                        <p className="text-sm font-medium">
                          {typeof schedule.schedule === 'string' ? 
                  (schedule.schedule.includes('12/12') ? '600' : '400') : 
                  (Array.isArray(schedule.schedule) ? Math.max(...schedule.schedule.map((p: any) => p.intensity)) : '500')} μmol
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Daily Light Hours</p>
                        <p className="text-sm font-medium">
                          {typeof schedule.schedule === 'string' ? 
                            (schedule.schedule.match(/(\d+)\/(\d+)/) ? schedule.schedule.split('/')[0] : '12') : 
                            (Array.isArray(schedule.schedule) ? schedule.schedule.filter((p: any) => p.intensity > 0).length * 2 : '12')}h
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Avg Intensity</p>
                        <p className="text-sm font-medium">
                          {typeof schedule.schedule === 'string' ? 
                            (schedule.schedule.includes('12/12') ? '500' : '300') : 
                            (Array.isArray(schedule.schedule) && schedule.schedule.length > 0 ? 
                              (schedule.schedule.reduce((sum: number, p: any) => sum + p.intensity, 0) / schedule.schedule.length).toFixed(0) : '400')} μmol
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {viewMode === "analytics" && analytics && (
          <>
            {/* Schedule Type Distribution and Daily Light Hours */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-medium text-gray-900">Schedule Type Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.scheduleTypeDistribution || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="type" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" fill="#F59E0B" name="Schedules" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-medium text-gray-900">Daily Light Hours by Room</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.dailyLightHours || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="room" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="hours" fill="#10B981" name="Light Hours" />
                        <Bar dataKey="avgIntensity" fill="#3B82F6" name="Avg Intensity (μmol)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {viewMode === "control" && (
          <Card className="shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">Manual Light Control</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map((room) => (
                  <div key={room} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900">{room}</h3>
                      <Switch />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600">Intensity</label>
                        <input 
                          type="range" 
                          min="0" 
                          max="1000" 
                          className="w-full mt-1"
                          defaultValue="800"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>0</span>
                          <span>500</span>
                          <span>1000 μmol</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Power className="w-4 h-4 mr-1" />
                          Off
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          Auto
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
