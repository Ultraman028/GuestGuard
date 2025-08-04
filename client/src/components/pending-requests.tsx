import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock } from "lucide-react";
import type { VisitRequestWithRelations } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function PendingRequests() {
  const { data: pendingRequests, isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: ["/api/visit-requests/pending"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse flex space-x-4">
                <div className="rounded-full bg-gray-300 h-16 w-16"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/4"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!pendingRequests || pendingRequests.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Requests</h3>
        <p className="text-gray-500">All guest requests have been processed.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-medium mb-2">Pending Guest Requests</h2>
        <p className="text-gray-600">Requests awaiting homeowner approval</p>
      </div>

      <div className="space-y-4">
        {pendingRequests.map((request) => (
          <Card key={request.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={request.guest.photoUrl || undefined} alt={request.guest.name} />
                    <AvatarFallback>
                      {request.guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-medium">{request.guest.name}</h3>
                    <p className="text-gray-600">{request.guest.phone}</p>
                    <p className="text-sm text-gray-500">
                      Visiting: <span className="font-medium">
                        {request.homeowner.apartment} - {request.homeowner.name}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Requested: <span>{formatDistanceToNow(new Date(request.requestedAt))} ago</span>
                    </p>
                    {request.purpose && (
                      <p className="text-sm text-gray-500 mt-1">
                        Purpose: {request.purpose}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className="bg-warning text-white">
                    Pending
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
