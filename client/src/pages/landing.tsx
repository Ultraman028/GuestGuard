import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Home as HomeIcon, Users, Camera } from "lucide-react";

interface LandingProps {
  onSelectUserType: (userType: 'security' | 'homeowner') => void;
}

export default function Landing({ onSelectUserType }: LandingProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Shield className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">SecureGate</h1>
          <p className="text-xl text-gray-600 mb-8">
            Advanced Visitor Management System for Apartment Complexes
          </p>
          <p className="text-gray-500">
            Streamline guest registration, approval workflows, and security monitoring
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center">
            <CardContent className="p-6">
              <Camera className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Photo Registration</h3>
              <p className="text-gray-600 text-sm">
                Capture guest photos and contact information for security verification
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Real-time Approval</h3>
              <p className="text-gray-600 text-sm">
                Homeowners receive instant notifications to approve or reject visitors
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Security Tracking</h3>
              <p className="text-gray-600 text-sm">
                Complete visit history and automated data cleanup for privacy
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Login Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center justify-center text-center">
                <Shield className="h-8 w-8 text-primary mr-3" />
                Security Access
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-6">
                For security officers to register guests and manage visitor access
              </p>
              <Button 
                className="w-full bg-primary hover:bg-blue-700"
                onClick={() => onSelectUserType('security')}
              >
                Access Security Dashboard
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center justify-center text-center">
                <HomeIcon className="h-8 w-8 text-primary mr-3" />
                Homeowner Portal
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-6">
                For residents to review and approve guest visit requests
              </p>
              <Button 
                className="w-full bg-primary hover:bg-blue-700"
                onClick={() => onSelectUserType('homeowner')}
              >
                Access Homeowner Portal
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Powered by SecureGate - Keeping your community safe and connected</p>
        </div>
      </div>
    </div>
  );
}