import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { History, Clock, CheckCircle, XCircle, LogIn, LogOut, Search, Phone, Home as HomeIcon } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { VisitRequestWithRelations } from "@shared/schema";
import { format, formatDistanceToNow } from "date-fns";

export default function GuestHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: visitHistory = [], isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: ["/api/visit-requests/history"],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  const checkinMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await apiRequest("PATCH", `/api/visit-requests/${requestId}/checkin`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Check-in Recorded",
        description: "Guest has been checked in successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
    },
    onError: () => {
      toast({
        title: "Check-in Failed",
        description: "Could not record check-in. Please try again.",
        variant: "destructive",
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await apiRequest("PATCH", `/api/visit-requests/${requestId}/checkout`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Check-out Recorded",
        description: "Guest has been checked out successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
    },
    onError: () => {
      toast({
        title: "Check-out Failed",
        description: "Could not record check-out. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredHistory = visitHistory.filter(
    (request) =>
      request.guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.homeowner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.homeowner.apartment.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (request: VisitRequestWithRelations) => {
    if (request.status === "approved") {
      if (request.checkoutAt) {
        return <Badge className="bg-gray-500 text-white">Completed</Badge>;
      } else if (request.checkinAt) {
        return <Badge className="bg-blue-500 text-white">Checked In</Badge>;
      } else {
        return <Badge className="bg-secondary text-white">Approved</Badge>;
      }
    } else if (request.status === "rejected") {
      return <Badge variant="destructive">Rejected</Badge>;
    } else {
      return <Badge variant="secondary" className="bg-warning text-white">Pending</Badge>;
    }
  };

  const canCheckin = (request: VisitRequestWithRelations) => {
    return request.status === "approved" && !request.checkinAt;
  };

  const canCheckout = (request: VisitRequestWithRelations) => {
    return request.status === "approved" && request.checkinAt && !request.checkoutAt;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="flex space-x-4">
                  <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </div>
                  <div className="w-20 h-6 bg-gray-300 rounded"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <History className="h-5 w-5 mr-2" />
            Visit History & Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by guest name, homeowner, or apartment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {filteredHistory.length === 0 ? (
        <div className="text-center py-12">
          <History className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">
            {searchTerm ? "No Matching Records" : "No Visit History"}
          </h3>
          <p className="text-gray-500">
            {searchTerm ? "Try adjusting your search terms." : "Guest visit records will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((request) => (
            <Card key={request.id}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4">
                  <div className="flex space-x-4 flex-1">
                    <Avatar className="w-12 h-12 flex-shrink-0">
                      <AvatarImage src={request.guest.photoUrl || undefined} alt={request.guest.name} />
                      <AvatarFallback>
                        {request.guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-lg truncate">{request.guest.name}</h4>
                      <p className="text-gray-600 flex items-center mt-1">
                        <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{request.guest.phone}</span>
                      </p>
                      <p className="text-gray-600 flex items-center mt-1">
                        <HomeIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{request.homeowner.name} - {request.homeowner.apartment}</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
                    {getStatusBadge(request)}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-gray-700">Requested</p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(request.requestedAt), "MMM d, yyyy h:mm a")}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(request.requestedAt))} ago
                    </p>
                  </div>

                  {request.respondedAt && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">
                        {request.status === "approved" ? "Approved" : "Rejected"}
                      </p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(request.respondedAt), "MMM d, yyyy h:mm a")}
                      </p>
                      {request.rejectionReason && (
                        <p className="text-xs text-red-600 mt-1">
                          Reason: {request.rejectionReason}
                        </p>
                      )}
                    </div>
                  )}

                  {request.checkinAt && (
                    <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                      <p className="text-sm font-medium text-green-700 flex items-center">
                        <LogIn className="h-3 w-3 mr-1" />
                        Checked In
                      </p>
                      <p className="text-sm text-green-600">
                        {format(new Date(request.checkinAt), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                  )}

                  {request.checkoutAt && (
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-sm font-medium text-blue-700 flex items-center">
                        <LogOut className="h-3 w-3 mr-1" />
                        Checked Out
                      </p>
                      <p className="text-sm text-blue-600">
                        {format(new Date(request.checkoutAt), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                  )}
                </div>

                {request.purpose && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Purpose of Visit:</p>
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      {request.purpose}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2">
                  {canCheckin(request) && (
                    <Button
                      onClick={() => checkinMutation.mutate(request.id)}
                      disabled={checkinMutation.isPending}
                      className="flex-1 bg-secondary hover:bg-green-700 text-white"
                    >
                      <LogIn className="h-4 w-4 mr-2" />
                      Check In Guest
                    </Button>
                  )}

                  {canCheckout(request) && (
                    <Button
                      onClick={() => checkoutMutation.mutate(request.id)}
                      disabled={checkoutMutation.isPending}
                      variant="outline"
                      className="flex-1"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Check Out Guest
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}