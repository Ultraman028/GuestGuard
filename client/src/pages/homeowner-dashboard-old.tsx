import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Check, X, Bell, LogOut, Home as HomeIcon, Phone, Clock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import NotificationPanel from "@/components/notification-panel";
import type { Homeowner, VisitRequestWithRelations, NotificationWithRelations } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface HomeownerDashboardProps {
  user: Homeowner & { role: 'homeowner' };
  onLogout: () => void;
}

export default function HomeownerDashboard({ user, onLogout }: HomeownerDashboardProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notificationCount = { count: 0 } } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications", user.id, "homeowner", "count"],
    refetchInterval: 5000, // Check every 5 seconds for homeowners
  });

  const { data: notifications = [] } = useQuery<NotificationWithRelations[]>({
    queryKey: ["/api/notifications", user.id, "homeowner"],
    refetchInterval: 30000,
  });

  const { data: homeownerRequests = [], isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: ["/api/visit-requests/homeowner", user.id],
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, rejectionReason }: { id: string; status: string; rejectionReason?: string }) => {
      const response = await apiRequest("PATCH", `/api/visit-requests/${id}/status`, {
        status,
        rejectionReason,
      });
      return response.json();
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Success",
        description: `Guest request ${variables.status === "approved" ? "approved" : "rejected"} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update request status. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (requestId: string) => {
    updateStatusMutation.mutate({ id: requestId, status: "approved" });
  };

  const handleReject = (requestId: string) => {
    const reason = prompt("Please provide a reason for rejection:");
    if (reason) {
      updateStatusMutation.mutate({ 
        id: requestId, 
        status: "rejected", 
        rejectionReason: reason 
      });
    }
  };

  const pendingRequests = homeownerRequests?.filter(r => r.status === "pending") || [];
  const recentRequests = homeownerRequests?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white shadow-material sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <HomeIcon className="text-primary text-2xl" />
              <h1 className="text-xl font-medium text-on-surface">SecureGate - Homeowner</h1>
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
                  <NotificationPanel
                    notifications={notifications}
                    userId={user.id}
                    userType="homeowner"
                    onClose={() => setShowNotifications(false)}
                  />
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{user.name}</span>
              </div>
              
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-medium mb-2">Welcome, {user.name}</h2>
          <p className="text-gray-600">Apartment: {user.apartment}</p>
        </div>

        {/* Homeowner Info Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="text-lg">
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-medium">{user.name}</h3>
                  <p className="text-gray-600 flex items-center">
                    <HomeIcon className="h-4 w-4 mr-1" />
                    {user.apartment}
                  </p>
                  <p className="text-sm text-gray-500 flex items-center">
                    <Phone className="h-4 w-4 mr-1" />
                    {user.phone}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Pending Requests</p>
                <p className="text-2xl font-bold text-warning">
                  {pendingRequests.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Approval Requests */}
        <div className="space-y-6">
          <h3 className="text-xl font-medium">Guest Requests Requiring Your Approval</h3>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
                      <div className="flex space-x-4">
                        <div className="w-24 h-24 bg-gray-300 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-300 rounded w-1/4"></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Requests</h3>
              <p className="text-gray-500">All guest requests have been processed.</p>
            </div>
          ) : (
            pendingRequests.map((request) => (
              <Card key={request.id} className="border-l-4 border-warning">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium text-warning">New Guest Request</h3>
                      <p className="text-sm text-gray-500">
                        Received: <span>{formatDistanceToNow(new Date(request.requestedAt))} ago</span>
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-warning text-white">
                      Awaiting Response
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex space-x-4">
                      <Avatar className="w-24 h-24">
                        <AvatarImage src={request.guest.photoUrl || undefined} alt={request.guest.name} />
                        <AvatarFallback className="text-lg">
                          {request.guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="text-lg font-medium mb-2">{request.guest.name}</h4>
                        <p className="text-gray-600 mb-1 flex items-center">
                          <Phone className="h-4 w-4 mr-2" />
                          {request.guest.phone}
                        </p>
                        <p className="text-gray-600 mb-1 flex items-center">
                          <Clock className="h-4 w-4 mr-2" />
                          Arrival time: Now
                        </p>
                        <p className="text-gray-600 flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          Registered by: {request.securityOfficer || "Security"}
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Visit Details</h5>
                      <p className="text-sm text-gray-600 mb-3">
                        {request.purpose || "No specific purpose provided"}
                      </p>
                      
                      <div className="flex space-x-3">
                        <Button
                          onClick={() => handleApprove(request.id)}
                          disabled={updateStatusMutation.isPending}
                          className="flex-1 bg-secondary hover:bg-green-700 text-white"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleReject(request.id)}
                          disabled={updateStatusMutation.isPending}
                          variant="destructive"
                          className="flex-1"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}

          {/* Recent Requests History */}
          {recentRequests.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-medium mb-4">Recent Requests</h3>
              <div className="space-y-3">
                {recentRequests.map((request) => (
                  <Card key={request.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={request.guest.photoUrl || undefined} alt={request.guest.name} />
                            <AvatarFallback>
                              {request.guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{request.guest.name}</p>
                            <p className="text-sm text-gray-500">
                              {formatDistanceToNow(new Date(request.requestedAt))} ago
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {request.status === "approved" && (
                            <Badge className="bg-secondary text-white">Approved</Badge>
                          )}
                          {request.status === "rejected" && (
                            <Badge variant="destructive">Rejected</Badge>
                          )}
                          {request.status === "pending" && (
                            <Badge variant="secondary" className="bg-warning text-white">Pending</Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}