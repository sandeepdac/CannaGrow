import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Thermometer, 
  Lightbulb, 
  ClipboardList, 
  Leaf, 
  FileBarChart, 
  Settings,
  Sprout,
  Bot,
  TrendingUp,
  Shield
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Environment", href: "/environment", icon: Thermometer },
  { name: "Lighting", href: "/lighting", icon: Lightbulb },
  { name: "Harvest Logs", href: "/harvest-logs", icon: ClipboardList },
  { name: "Plant Health", href: "/plant-health", icon: Leaf },
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { name: "KPIs", href: "/kpis", icon: TrendingUp },
  { name: "Compliance", href: "/compliance", icon: Shield },
  { name: "Reports", href: "/reports", icon: FileBarChart },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <nav className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Sprout className="text-cannabis-500 text-2xl" />
          <span className="text-xl font-bold text-gray-900">GrowAnalytics</span>
        </div>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center px-3 py-2 text-sm font-medium rounded-md group",
                isActive
                  ? "text-white bg-cannabis-500"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <Icon className="mr-3 h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </div>
      
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-cannabis-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">JD</span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-700">John Doe</p>
            <p className="text-xs text-gray-500">Master Grower</p>
          </div>
        </div>
      </div>
    </nav>
  );
}
