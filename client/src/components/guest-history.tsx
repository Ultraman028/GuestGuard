import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, History } from "lucide-react";
import type { VisitRequestWithRelations } from "@shared/schema";
import { format } from "date-fns";

export default function GuestHistory() {
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const { data: visitHistory, isLoading } = useQuery<VisitRequestWithRelations[]>({
    queryKey: ["/api/visit-requests/history"],
  });

  const filteredHistory = visitHistory?.filter((visit) => {
    if (statusFilter && visit.status !== statusFilter) {
      return false;
    }
    if (dateFilter) {
      const visitDate = format(new Date(visit.requestedAt), "yyyy-MM-dd");
      if (visitDate !== dateFilter) {
        return false;
      }
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-secondary text-white">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      case "pending":
        return <Badge variant="secondary" className="bg-warning text-white">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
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

  if (!visitHistory || visitHistory.length === 0) {
    return (
      <div className="text-center py-12">
        <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Visit History</h3>
        <p className="text-gray-500">No guest visits have been recorded yet.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-medium mb-2">Guest Visit History</h2>
        <p className="text-gray-600">Recent guest visits and their status</p>
      </div>

      {/* Filter Controls */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Date Range</Label>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button className="bg-primary hover:bg-blue-700">
                <Search className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History List */}
      <div className="space-y-4">
        {filteredHistory?.map((visit) => (
          <Card key={visit.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={visit.guest.photoUrl || undefined} alt={visit.guest.name} />
                    <AvatarFallback>
                      {visit.guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-medium">{visit.guest.name}</h3>
                    <p className="text-gray-600">{visit.guest.phone}</p>
                    <p className="text-sm text-gray-500">
                      {visit.status === "approved" ? "Visited" : "Attempted visit"}: 
                      <span className="font-medium ml-1">
                        {visit.homeowner.apartment} - {visit.homeowner.name}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Date: <span>{format(new Date(visit.requestedAt), "PPp")}</span>
                    </p>
                    {visit.purpose && (
                      <p className="text-sm text-gray-500">
                        Purpose: {visit.purpose}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  {getStatusBadge(visit.status)}
                  {visit.status === "approved" && (
                    <div className="mt-2 text-sm text-gray-500">
                      {visit.checkinAt && (
                        <p>Check-in: {format(new Date(visit.checkinAt), "p")}</p>
                      )}
                      {visit.checkoutAt && (
                        <p>Check-out: {format(new Date(visit.checkoutAt), "p")}</p>
                      )}
                    </div>
                  )}
                  {visit.status === "rejected" && visit.rejectionReason && (
                    <p className="text-sm text-gray-500 mt-2">
                      Reason: {visit.rejectionReason}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
