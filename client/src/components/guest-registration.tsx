import { useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, Upload, X, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Homeowner } from "@shared/schema";

export default function GuestRegistration() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    purpose: "",
    homeownerId: "",
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: homeowners = [] } = useQuery<Homeowner[]>({
    queryKey: ["/api/homeowners"],
  });

  const registerGuestMutation = useMutation({
    mutationFn: async () => {
      // First create the guest with photo
      const formDataObj = new FormData();
      formDataObj.append("name", formData.name);
      formDataObj.append("phone", formData.phone);
      
      if (photoFile) {
        formDataObj.append("photo", photoFile);
      }

      const response = await fetch("/api/guests", {
        method: "POST",
        body: formDataObj,
      });

      if (!response.ok) {
        throw new Error("Failed to register guest");
      }

      const guest = await response.json();

      // Now create the visit request
      const visitResponse = await apiRequest("POST", "/api/visit-requests", {
        guestId: guest.id,
        homeownerId: formData.homeownerId,
        purpose: formData.purpose,
      });

      if (!visitResponse.ok) {
        throw new Error("Failed to create visit request");
      }

      return visitResponse.json();
    },
    onSuccess: () => {
      toast({
        title: "Guest Registered Successfully",
        description: "Visit request sent to homeowner for approval. They will receive an instant notification.",
      });
      
      // Reset form
      setFormData({ name: "", phone: "", purpose: "", homeownerId: "" });
      setPhotoFile(null);
      setPhotoPreview(null);
      
      // Invalidate queries to refresh data immediately
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/visit-requests/history"] });
    },
    onError: () => {
      toast({
        title: "Registration Failed",
        description: "Could not register guest. Please try again.",
        variant: "destructive",
      });
    },
  });

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please use file upload instead.",
        variant: "destructive",
      });
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext("2d");
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "guest-photo.jpg", { type: "image/jpeg" });
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(blob));
            stopCamera();
          }
        }, "image/jpeg", 0.8);
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.homeownerId) {
      toast({
        title: "Missing Information",
        description: "Please select a homeowner.",
        variant: "destructive",
      });
      return;
    }
    registerGuestMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Register New Guest</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Guest Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter guest's full name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter phone number"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="homeowner">Visiting Homeowner</Label>
              <Select 
                value={formData.homeownerId} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, homeownerId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select homeowner to visit" />
                </SelectTrigger>
                <SelectContent>
                  {homeowners.map((homeowner) => (
                    <SelectItem key={homeowner.id} value={homeowner.id}>
                      {homeowner.name} - {homeowner.apartment}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="purpose">Purpose of Visit</Label>
              <Textarea
                id="purpose"
                value={formData.purpose}
                onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                placeholder="Enter the purpose of the visit (optional)"
                rows={3}
              />
            </div>

            {/* Photo Capture Section */}
            <div>
              <Label>Guest Photo</Label>
              <div className="mt-2 space-y-4">
                {!photoPreview && !showCamera && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={startCamera}
                      className="flex-1"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Take Photo
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Photo
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                )}

                {showCamera && (
                  <div className="space-y-4">
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-64 object-cover"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={capturePhoto}
                        className="flex-1"
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        Capture
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={stopCamera}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {photoPreview && (
                  <div className="space-y-4">
                    <div className="relative">
                      <img
                        src={photoPreview}
                        alt="Guest photo"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={removePhoto}
                        className="absolute top-2 right-2"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={registerGuestMutation.isPending}
            >
              {registerGuestMutation.isPending ? (
                "Registering Guest..."
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Register Guest
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}