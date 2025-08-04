import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Clock, User, Phone, Home as HomeIcon } from "lucide-react";
import type { VisitRequestWithRelations } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function PendingRequests() {
  const { data: pendingRequests = [], isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: ["/api/visit-requests/pending"],
    refetchInterval: 2000, // Refresh every 2 seconds for real-time updates
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="flex space-x-4">
                  <div className="w-16 h-16 bg-gray-300 rounded-full"></div>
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
    );
  }

  if (pendingRequests.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-medium text-gray-900 mb-2">No Pending Requests</h3>
        <p className="text-gray-500">All guest requests have been processed by homeowners.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Pending Approval Requests</h3>
        <Badge variant="secondary" className="bg-warning text-white">
          {pendingRequests.length} Pending
        </Badge>
      </div>

      {pendingRequests.map((request) => (
        <Card key={request.id} className="border-l-4 border-warning">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
              <div>
                <h4 className="font-medium text-warning">Awaiting Homeowner Approval</h4>
                <p className="text-sm text-gray-500">
                  Requested {formatDistanceToNow(new Date(request.requestedAt))} ago
                </p>
              </div>
              <Badge variant="secondary" className="bg-warning text-white mt-2 sm:mt-0 w-fit">
                Pending Response
              </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Guest Information */}
              <div className="flex space-x-4">
                <Avatar className="w-16 h-16 flex-shrink-0">
                  <AvatarImage src={request.guest.photoUrl || undefined} alt={request.guest.name} />
                  <AvatarFallback className="text-lg">
                    {request.guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h5 className="text-lg font-medium truncate">{request.guest.name}</h5>
                  <p className="text-gray-600 flex items-center mt-1">
                    <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{request.guest.phone}</span>
                  </p>
                  <p className="text-gray-600 flex items-center mt-1">
                    <User className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">Registered by Security</span>
                  </p>
                </div>
              </div>

              {/* Visit Details */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h6 className="font-medium mb-2 flex items-center">
                  <HomeIcon className="h-4 w-4 mr-2" />
                  Visit Details
                </h6>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Visiting:</span> {request.homeowner.name}
                  </p>
                  <p>
                    <span className="font-medium">Apartment:</span> {request.homeowner.apartment}
                  </p>
                  <p>
                    <span className="font-medium">Purpose:</span>{" "}
                    <span className="text-gray-600">
                      {request.purpose || "No specific purpose provided"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800">
                📱 <strong>Notification sent to {request.homeowner.name}</strong> - 
                Waiting for approval response. The homeowner will approve or reject this request through their portal.
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}