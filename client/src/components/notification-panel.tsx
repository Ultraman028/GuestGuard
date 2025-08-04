import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Bell, 
  Check, 
  X, 
  Clock, 
  User, 
  Phone, 
  Home as HomeIcon,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { NotificationWithRelations } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface NotificationPanelProps {
  userId: string;
  userType: 'homeowner' | 'security';
}

export default function NotificationPanel({ userId, userType }: NotificationPanelProps) {
  const [selectedNotification, setSelectedNotification] = useState<NotificationWithRelations | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery<NotificationWithRelations[]>({
    queryKey: ["/api/notifications", userId],
    refetchInterval: 5000, // Check for new notifications every 5 seconds
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await apiRequest("PATCH", `/api/notifications/${notificationId}/read`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const respondToRequestMutation = useMutation({
    mutationFn: async ({ requestId, status, reason }: { requestId: string; status: 'approved' | 'rejected'; reason?: string }) => {
      const response = await apiRequest("PATCH", `/api/visit-requests/${requestId}/respond`, {
        status,
        rejectionReason: reason,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Response Sent",
        description: "Your response has been sent to security.",
      });
      setSelectedNotification(null);
      setRejectionReason("");
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
    },
    onError: () => {
      toast({
        title: "Response Failed",
        description: "Could not send response. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNotificationClick = (notification: NotificationWithRelations) => {
    setSelectedNotification(notification);
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleApprove = () => {
    if (selectedNotification?.visitRequest) {
      respondToRequestMutation.mutate({
        requestId: selectedNotification.visitRequest.id,
        status: 'approved',
      });
    }
  };

  const handleReject = () => {
    if (selectedNotification?.visitRequest) {
      respondToRequestMutation.mutate({
        requestId: selectedNotification.visitRequest.id,
        status: 'rejected',
        reason: rejectionReason || "Request rejected by homeowner",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex space-x-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Notifications
            </div>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="notification-badge">
                {unreadCount} New
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Notifications</h3>
              <p className="text-gray-500">You're all caught up! New notifications will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    !notification.isRead 
                      ? 'border-primary bg-primary/5 hover:bg-primary/10' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      !notification.isRead ? 'bg-primary' : 'bg-gray-300'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`font-medium ${!notification.isRead ? 'text-primary' : 'text-gray-900'}`}>
                          {notification.title}
                        </h4>
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {formatDistanceToNow(new Date(notification.createdAt))} ago
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {notification.message}
                      </p>
                      {notification.type === 'request' && notification.visitRequest && (
                        <div className="mt-2 text-xs text-gray-500">
                          Guest: {notification.visitRequest.guest?.name} • Click to respond
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Detail Modal */}
      {selectedNotification && selectedNotification.type === 'request' && selectedNotification.visitRequest && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-primary" />
              Guest Visit Request
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Guest Information */}
              <div className="flex space-x-4">
                <Avatar className="w-16 h-16 flex-shrink-0">
                  <AvatarImage 
                    src={selectedNotification.visitRequest.guest?.photoUrl || undefined} 
                    alt={selectedNotification.visitRequest.guest?.name} 
                  />
                  <AvatarFallback className="text-lg">
                    {selectedNotification.visitRequest.guest?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {selectedNotification.visitRequest.guest?.name}
                  </h3>
                  <p className="text-gray-600 flex items-center mt-2">
                    <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{selectedNotification.visitRequest.guest?.phone}</span>
                  </p>
                  <p className="text-gray-600 flex items-center mt-1">
                    <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">
                      Requested {formatDistanceToNow(new Date(selectedNotification.visitRequest.requestedAt))} ago
                    </span>
                  </p>
                </div>
              </div>

              {/* Visit Details */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3 flex items-center">
                  <HomeIcon className="h-4 w-4 mr-2" />
                  Visit Details
                </h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Purpose:</span>{" "}
                    <span className="text-gray-600">
                      {selectedNotification.visitRequest.purpose || "No specific purpose provided"}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium">Registered by:</span>{" "}
                    <span className="text-gray-600">Security Staff</span>
                  </p>
                </div>
              </div>
            </div>

            {selectedNotification.visitRequest.status === 'pending' && (
              <>
                <div>
                  <Label htmlFor="rejection-reason">Rejection Reason (optional)</Label>
                  <Textarea
                    id="rejection-reason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejection (optional)"
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleApprove}
                    disabled={respondToRequestMutation.isPending}
                    className="flex-1 bg-secondary hover:bg-green-700 text-white"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Approve Visit
                  </Button>
                  <Button
                    onClick={handleReject}
                    disabled={respondToRequestMutation.isPending}
                    variant="destructive"
                    className="flex-1"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Reject Visit
                  </Button>
                  <Button
                    onClick={() => setSelectedNotification(null)}
                    variant="outline"
                    className="flex-1"
                  >
                    Close
                  </Button>
                </div>
              </>
            )}

            {selectedNotification.visitRequest.status !== 'pending' && (
              <div className="flex justify-center">
                <Button
                  onClick={() => setSelectedNotification(null)}
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  Close
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}