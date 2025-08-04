
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, Home as HomeIcon, Bell, Clock, Phone, User, Check, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import NotificationPanel from "@/components/notification-panel";
import type { Homeowner, VisitRequestWithRelations } from "@shared/schema";

interface HomeownerDashboardProps {
  user: Homeowner & { role: 'homeowner' };
  onLogout: () => void;
}

async function apiRequest(method: string, url: string, data?: any) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response;
}

export default function HomeownerDashboard({ user, onLogout }: HomeownerDashboardProps) {
  const queryClient = useQueryClient();

  // Fetch pending requests for this homeowner
  const { data: homeownerRequests = [], isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: [`/api/visit-requests/homeowner/${user.id}`],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  // Mutation for approving/rejecting requests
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
      // Invalidate all relevant queries for real-time updates
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests/pending"] });
      queryClient.invalidateQueries({ queryKey: [`/api/visit-requests/homeowner/${user.id}`] });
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

  const pendingRequests = homeownerRequests.filter(r => r.status === "pending");
  const recentRequests = homeownerRequests.slice(0, 5);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <HomeIcon className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Homeowner Portal</h1>
                <p className="text-primary-foreground/80">
                  Welcome back, {user.name}
                </p>
              </div>
            </div>
            <Button 
              onClick={onLogout}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Welcome Card */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <HomeIcon className="h-5 w-5 mr-2" />
                  Your Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="font-medium">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Unit Number</p>
                  <p className="font-medium">{user.unitNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Phone</p>
                  <p className="font-medium">{user.phone}</p>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    You will receive notifications when security staff register guests for your unit. 
                    Please approve or reject visit requests promptly.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications Panel */}
          <div className="lg:col-span-2">
            <NotificationPanel userId={user.id} userType="homeowner" />
          </div>
        </div>

        {/* Pending Requests Section */}
        {pendingRequests.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Pending Guest Requests</h2>
              <Badge variant="secondary" className="bg-warning text-white">
                {pendingRequests.length} Pending
              </Badge>
            </div>

            <div className="space-y-6">
              {pendingRequests.map((request) => (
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
                        <h6 className="font-medium mb-2">Visit Details</h6>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-medium">Purpose:</span>{" "}
                            <span className="text-gray-600">
                              {request.purpose || "No specific purpose provided"}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 mt-6">
                      <Button
                        onClick={() => handleApprove(request.id)}
                        disabled={updateStatusMutation.isPending}
                        className="flex-1 bg-secondary hover:bg-green-700 text-white"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Approve Guest
                      </Button>
                      <Button
                        onClick={() => handleReject(request.id)}
                        disabled={updateStatusMutation.isPending}
                        variant="destructive"
                        className="flex-1"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Reject Guest
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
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
      </main>
    </div>
  );
}
