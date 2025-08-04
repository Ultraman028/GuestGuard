import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogOut, Home as HomeIcon, Bell } from "lucide-react";
import NotificationPanel from "@/components/notification-panel";
import type { Homeowner } from "@shared/schema";

interface HomeownerDashboardProps {
  user: Homeowner & { role: 'homeowner' };
  onLogout: () => void;
}

export default function HomeownerDashboard({ user, onLogout }: HomeownerDashboardProps) {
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
                    You will receive notifications here when security staff register guests for your unit. 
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
      </main>
    </div>
  );
}