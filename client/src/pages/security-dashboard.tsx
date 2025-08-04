import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Shield, LogOut, Clock, History, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import GuestRegistration from "@/components/guest-registration";
import PendingRequests from "@/components/pending-requests";
import GuestHistory from "@/components/guest-history";
import NotificationPanel from "@/components/notification-panel";
import type { NotificationWithRelations } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Tab = "guest-registration" | "pending-requests" | "guest-history" | "settings";

interface SecurityDashboardProps {
  user: { username: string; role: 'security' };
  onLogout: () => void;
}

export default function SecurityDashboard({ user, onLogout }: SecurityDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("guest-registration");
  const [showNotifications, setShowNotifications] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast(); // Use the useToast hook

  const { data: notificationCount = { count: 0 } } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/security/security/count"],
    refetchInterval: 2000, // Check every 2 seconds
  });

  const { data: notifications = [] } = useQuery<NotificationWithRelations[]>({
    queryKey: ["/api/notifications/security/security"],
    refetchInterval: 5000, // Refresh every 5 seconds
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
    {
      id: "settings" as Tab,
      label: "Settings",
      icon: Settings,
    },
  ];

  const cleanupMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/cleanup", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to cleanup old guests");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Old guest records have been cleaned up",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests/history"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cleanup old guests",
        variant: "destructive",
      });
    },
  });

  const clearDatabaseMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/clear-database", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to clear database");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Database has been cleared completely",
      });
      // Invalidate all queries to refresh the UI
      queryClient.invalidateQueries();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear database",
        variant: "destructive",
      });
    },
  });

  const renderContent = () => {
    switch (activeTab) {
      case "guest-registration":
        return <GuestRegistration />;
      case "pending-requests":
        return <PendingRequests />;
      case "guest-history":
        return <GuestHistory />;
      case "settings":
        return (
          <Tabs defaultValue="settings" className="w-full">
            <TabsList>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Guest Management</h3>
                    <Button 
                      onClick={() => cleanupMutation.mutate()}
                      disabled={cleanupMutation.isPending}
                      variant="outline"
                    >
                      {cleanupMutation.isPending ? "Cleaning..." : "Cleanup Old Guests"}
                    </Button>
                    <p className="text-sm text-gray-600 mt-2">
                      Remove guest records older than 2 months
                    </p>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-medium mb-2 text-red-600">Danger Zone</h3>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="destructive"
                          className="bg-red-600 hover:bg-red-700"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Clear All Database Data
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete all data from the database including:
                            <ul className="list-disc list-inside mt-2 space-y-1">
                              <li>All homeowner accounts</li>
                              <li>All guest records</li>
                              <li>All visit requests</li>
                              <li>All notifications</li>
                            </ul>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => clearDatabaseMutation.mutate()}
                            disabled={clearDatabaseMutation.isPending}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            {clearDatabaseMutation.isPending ? "Clearing..." : "Yes, clear everything"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <p className="text-sm text-red-600 mt-2">
                      ⚠️ This will delete ALL data in the database permanently
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        );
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