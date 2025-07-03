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
  ChevronDown,
  ChevronRight,
  LogOut,
  Copy,
  Sun,
  Wind,
  Wifi
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const mainNavigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Rooms & Environment", href: "/environment", icon: Thermometer },
  { name: "IoT Integration", href: "/iot-integration", icon: Wifi },
  { name: "Lighting", href: "/lighting", icon: Lightbulb },
  { name: "Photosynthesis", href: "/photosynthesis", icon: Sun },
  { name: "Cure Room Management", href: "/cure-room-management", icon: Wind },
  { name: "Harvest", href: "/harvest", icon: ClipboardList },
  { name: "Plants", href: "/plants", icon: Leaf },
  { name: "KPIs", href: "/kpis", icon: TrendingUp },
  { name: "Compliance", href: "/compliance", icon: Shield },
  { name: "Reports", href: "/reports", icon: FileBarChart },
  { name: "Account", href: "/account", icon: Building2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

const aiFeatures = [
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { name: "Virtual Twin Replication", href: "/virtual-twins", icon: Copy },
  { name: "Strain Forecasting", href: "/ai/strain-forecasting", icon: Target },
  { name: "Anomaly Detection", href: "/ai/anomaly-detection", icon: AlertTriangle },
  { name: "Cost vs Yield Optimizer", href: "/ai/cost-yield-optimizer", icon: DollarSign },
  { name: "Compliance Alert AI", href: "/ai/compliance-alerts", icon: CheckCircle },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [isAIExpanded, setIsAIExpanded] = useState(true);
  const { user, logout } = useAuth();

  // Check if any AI feature is currently active
  const isAIFeatureActive = aiFeatures.some(item => location === item.href);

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
      
      <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {/* Main navigation */}
        {mainNavigation.map((item) => renderNavItem(item))}
        
        {/* AI Features Section */}
        <div className="pt-2">
          <button
            onClick={() => setIsAIExpanded(!isAIExpanded)}
            className={cn(
              "flex items-center w-full px-3 py-2 text-sm font-medium rounded-md group",
              isAIFeatureActive
                ? "text-white bg-cannabis-500"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            <Brain className="mr-3 h-4 w-4" />
            <span className="flex-1 text-left">AI Features</span>
            {isAIExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
          
          {/* AI Sub-items */}
          {isAIExpanded && (
            <div className="mt-1 space-y-1">
              {aiFeatures.map((item) => renderNavItem(item, true))}
            </div>
          )}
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
