import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, Send, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import PhotoCapture from "./photo-capture";
import type { Homeowner } from "@shared/schema";

export default function GuestRegistration() {
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [homeownerId, setHomeownerId] = useState("");
  const [visitPurpose, setVisitPurpose] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: homeowners, isLoading: homeownersLoading } = useQuery<Homeowner[]>({
    queryKey: ["/api/homeowners"],
  });

  const createGuestMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/guests", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Failed to create guest");
      }
      return response.json();
    },
    onSuccess: (guest) => {
      // Create visit request
      return visitRequestMutation.mutate({
        guestId: guest.id,
        homeownerId,
        purpose: visitPurpose,
        securityOfficer: "Officer Martinez",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to register guest. Please try again.",
        variant: "destructive",
      });
    },
  });

  const visitRequestMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/visit-requests", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Guest request sent to homeowner for approval.",
      });
      clearForm();
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create visit request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePhotoCapture = (file: File) => {
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
    setShowCamera(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePhotoCapture(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!guestName || !guestPhone || !homeownerId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("name", guestName);
    formData.append("phone", guestPhone);
    if (photoFile) {
      formData.append("photo", photoFile);
    }

    createGuestMutation.mutate(formData);
  };

  const clearForm = () => {
    setGuestName("");
    setGuestPhone("");
    setHomeownerId("");
    setVisitPurpose("");
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  if (showCamera) {
    return (
      <PhotoCapture
        onCapture={handlePhotoCapture}
        onCancel={() => setShowCamera(false)}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-center">Register New Guest</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Photo Capture Section */}
            <div className="space-y-4">
              <Label>Guest Photo</Label>
              <div className="flex flex-col items-center space-y-4">
                <div className="w-48 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  {photoPreview ? (
                    <img 
                      src={photoPreview} 
                      alt="Guest photo" 
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="text-center">
                      <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Take or upload photo</p>
                    </div>
                  )}
                </div>
                <div className="flex space-x-3">
                  <Button
                    type="button"
                    onClick={() => setShowCamera(true)}
                    className="bg-primary hover:bg-blue-700"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Take Photo
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => document.getElementById("file-upload")?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Guest Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="guest-name">Full Name *</Label>
                <Input
                  id="guest-name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Enter guest's full name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="guest-phone">Phone Number *</Label>
                <Input
                  id="guest-phone"
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                  required
                />
              </div>
            </div>

            {/* Homeowner Selection */}
            <div>
              <Label>Visiting Homeowner *</Label>
              <Select value={homeownerId} onValueChange={setHomeownerId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select homeowner..." />
                </SelectTrigger>
                <SelectContent>
                  {homeownersLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading homeowners...
                    </SelectItem>
                  ) : (
                    homeowners?.map((homeowner) => (
                      <SelectItem key={homeowner.id} value={homeowner.id}>
                        {homeowner.apartment} - {homeowner.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Purpose of Visit */}
            <div>
              <Label htmlFor="visit-purpose">Purpose of Visit</Label>
              <Textarea
                id="visit-purpose"
                value={visitPurpose}
                onChange={(e) => setVisitPurpose(e.target.value)}
                placeholder="Optional: Brief description of visit purpose"
                rows={3}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Button
                type="submit"
                className="flex-1 bg-primary hover:bg-blue-700"
                disabled={createGuestMutation.isPending || visitRequestMutation.isPending}
              >
                <Send className="h-4 w-4 mr-2" />
                {createGuestMutation.isPending || visitRequestMutation.isPending
                  ? "Sending..."
                  : "Send Request to Homeowner"}
              </Button>
              <Button type="button" variant="outline" onClick={clearForm}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Clear Form
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
