import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Thermometer, 
  Lightbulb, 
  ClipboardList, 
  Leaf, 
  FileBarChart, 
  Settings,
  Building2,
  Sprout,
  Bot,
  TrendingUp,
  Shield,
  Brain,
  Target,
  AlertTriangle,
  DollarSign,
  CheckCircle,

  LogOut,
  Copy,
  Sun,
  Wind,
  Wifi
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

// Main cultivation workflow
const mainNavigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Plants", href: "/plants", icon: Leaf },
  { name: "Rooms & Environment", href: "/environment", icon: Thermometer },
  { name: "Lighting", href: "/lighting", icon: Lightbulb },
  { name: "Harvest", href: "/harvest", icon: ClipboardList },
  { name: "Photosynthesis", href: "/photosynthesis", icon: Sun },
  { name: "Cure Room Management", href: "/cure-room-management", icon: Wind },
  { name: "Compliance", href: "/compliance", icon: Shield },
  { name: "IoT Integration", href: "/iot-integration", icon: Wifi },
];

// AI Partner section
const aiPartnerFeatures = [
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { name: "Virtual Twin Replication", href: "/virtual-twins", icon: Copy },
  { name: "Strain Forecasting", href: "/ai/strain-forecasting", icon: Target },
  { name: "Anomaly Detection", href: "/ai/anomaly-detection", icon: AlertTriangle },
  { name: "Cost vs Yield Optimizer", href: "/ai/cost-yield-optimizer", icon: DollarSign },
  { name: "Compliance Alert AI", href: "/ai/compliance-alerts", icon: CheckCircle },
];

// Account management section
const accountManagement = [
  { name: "Manage Account", href: "/manage-account", icon: Building2 },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const renderNavItem = (item: { name: string; href: string; icon: any }, isSubItem = false) => {
    const Icon = item.icon;
    const isActive = location === item.href;
    
    return (
      <Link
        key={item.name}
        href={item.href}
        className={cn(
          "flex items-center px-3 py-2 text-sm font-medium rounded-md group",
          isSubItem && "ml-4",
          isActive
            ? "text-white bg-cannabis-500"
            : "text-gray-600 hover:bg-gray-100"
        )}
      >
        <Icon className="mr-3 h-4 w-4" />
        {item.name}
      </Link>
    );
  };

  return (
    <nav className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Leaf className="text-green-600 text-2xl" />
          <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">CannaTwin</span>
        </div>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-6 overflow-y-auto">
        {/* Main Cultivation Workflow */}
        <div className="space-y-1">
          {mainNavigation.map((item) => renderNavItem(item))}
        </div>
        
        {/* AI Partner Section */}
        <div className="space-y-2">
          <div className="px-3 py-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">AI Partner</h3>
          </div>
          <div className="space-y-1">
            {aiPartnerFeatures.map((item) => renderNavItem(item))}
          </div>
        </div>

        {/* Account Management Section */}
        <div className="space-y-2">
          <div className="px-3 py-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Manage Account</h3>
          </div>
          <div className="space-y-1">
            {accountManagement.map((item) => renderNavItem(item))}
          </div>
        </div>
      </div>
      
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-cannabis-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user?.username?.slice(0, 2).toUpperCase() || "??"}
                </span>
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">{user?.username || "Unknown User"}</p>
              <p className="text-xs text-gray-500">{user?.role || "User"}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            className="text-gray-500 hover:text-gray-700"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
