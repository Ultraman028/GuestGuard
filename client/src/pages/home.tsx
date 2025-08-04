import { useState } from "react";
import { Bell, Shield, Home as HomeIcon, Clock, History, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import GuestRegistration from "@/components/guest-registration";
import PendingRequests from "@/components/pending-requests";
import GuestHistory from "@/components/guest-history";
import HomeownerDashboard from "@/components/homeowner-dashboard";

type Tab = "guest-registration" | "pending-requests" | "guest-history" | "homeowner-dashboard";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("guest-registration");
  const [notificationCount] = useState(3);

  const tabs = [
    {
      id: "guest-registration" as Tab,
      label: "Guest Registration",
      icon: UserPlus,
    },
    {
      id: "pending-requests" as Tab,
      label: "Pending Requests",
      icon: Clock,
    },
    {
      id: "guest-history" as Tab,
      label: "Visit History",
      icon: History,
    },
    {
      id: "homeowner-dashboard" as Tab,
      label: "Homeowner View",
      icon: HomeIcon,
    },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "guest-registration":
        return <GuestRegistration />;
      case "pending-requests":
        return <PendingRequests />;
      case "guest-history":
        return <GuestHistory />;
      case "homeowner-dashboard":
        return <HomeownerDashboard />;
      default:
        return <GuestRegistration />;
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white shadow-material sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Shield className="text-primary text-2xl" />
              <h1 className="text-xl font-medium text-on-surface">SecureGate</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notificationCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                  >
                    {notificationCount}
                  </Badge>
                )}
              </Button>
              <div className="flex items-center space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarImage src="/placeholder-officer.jpg" alt="Security Officer" />
                  <AvatarFallback>OM</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">Officer Martinez</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium whitespace-nowrap flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
}
