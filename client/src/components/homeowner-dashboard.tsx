import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, X, Home as HomeIcon, Phone, Clock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Homeowner, VisitRequestWithRelations } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function HomeownerDashboard() {
  const [selectedHomeowner, setSelectedHomeowner] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: homeowners } = useQuery<Homeowner[]>({
    queryKey: ["/api/homeowners"],
  });

  const { data: homeownerRequests, isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: ["/api/visit-requests/homeowner", selectedHomeowner],
    enabled: !!selectedHomeowner,
    refetchInterval: 30000,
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

  const selectedHomeownerData = homeowners?.find(h => h.id === selectedHomeowner);
  const pendingRequests = homeownerRequests?.filter(r => r.status === "pending") || [];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-medium mb-2">Homeowner Approval Dashboard</h2>
        <p className="text-gray-600">Review and approve/reject guest visit requests</p>
      </div>

      {/* Homeowner Selection */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Homeowner Account
              </label>
              <Select value={selectedHomeowner} onValueChange={setSelectedHomeowner}>
                <SelectTrigger className="max-w-md">
                  <SelectValue placeholder="Choose homeowner to view requests..." />
                </SelectTrigger>
                <SelectContent>
                  {homeowners?.map((homeowner) => (
                    <SelectItem key={homeowner.id} value={homeowner.id}>
                      {homeowner.apartment} - {homeowner.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedHomeownerData && (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback>
                      {selectedHomeownerData.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-medium">{selectedHomeownerData.name}</h3>
                    <p className="text-gray-600 flex items-center">
                      <HomeIcon className="h-4 w-4 mr-1" />
                      {selectedHomeownerData.apartment}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      {selectedHomeownerData.phone}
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
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pending Approval Requests */}
      {selectedHomeowner && (
        <div className="space-y-6">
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
        </div>
      )}
    </div>
  );
}
