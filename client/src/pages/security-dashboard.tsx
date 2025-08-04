import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Shield, LogOut, Clock, History, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import GuestRegistration from "@/components/guest-registration";
import PendingRequests from "@/components/pending-requests";
import GuestHistory from "@/components/guest-history";
import NotificationPanel from "@/components/notification-panel";
import type { NotificationWithRelations } from "@shared/schema";

type Tab = "guest-registration" | "pending-requests" | "guest-history";

interface SecurityDashboardProps {
  user: { username: string; role: 'security' };
  onLogout: () => void;
}

export default function SecurityDashboard({ user, onLogout }: SecurityDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("guest-registration");
  const [showNotifications, setShowNotifications] = useState(false);
  const queryClient = useQueryClient();

  const { data: notificationCount = { count: 0 } } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/security/security/count"],
    refetchInterval: 10000, // Check every 10 seconds
  });

  const { data: notifications = [] } = useQuery<NotificationWithRelations[]>({
    queryKey: ["/api/notifications/security/security"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const tabs = [
    {
      id: "guest-registration" as Tab,
      label: "Register Guest",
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
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "guest-registration":
        return <GuestRegistration />;
      case "pending-requests":
        return <PendingRequests />;
      case "guest-history":
        return <GuestHistory />;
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
              <h1 className="text-xl font-medium text-on-surface">SecureGate - Security</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative"
                >
                  <Bell className="h-5 w-5" />
                  {notificationCount.count > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                    >
                      {notificationCount.count}
                    </Badge>
                  )}
                </Button>
                
                {showNotifications && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-20 z-50">
                    <div className="bg-background max-w-4xl w-full mx-4 rounded-lg shadow-xl max-h-[80vh] overflow-auto">
                      <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold">Security Notifications</h2>
                        <Button onClick={() => setShowNotifications(false)} variant="outline" size="sm">
                          Close
                        </Button>
                      </div>
                      <div className="p-4">
                        <NotificationPanel userId="security" userType="security" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>SO</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{user.username}</span>
              </div>
              
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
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