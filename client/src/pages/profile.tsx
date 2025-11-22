import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, User } from "lucide-react";
import { useLocation } from "wouter";

export default function Profile() {
  const { userProfile, user } = useAuth();
  const [, setLocation] = useLocation();

  if (!userProfile || !user) {
    return (
      <div className="p-6 space-y-6 max-w-2xl">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-muted-foreground">
          Manage your account information
        </p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Your profile details and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarImage src={userProfile.photoURL} />
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
                {getInitials(userProfile.displayName || "User")}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="text-sm font-medium">Profile Picture</p>
              <p className="text-xs text-muted-foreground">
                {userProfile.photoURL ? "Using Google account photo" : "No photo set"}
              </p>
            </div>
          </div>

          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="display-name" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Display Name
            </Label>
            <Input
              id="display-name"
              value={userProfile.displayName || ""}
              disabled
              data-testid="input-display-name"
            />
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Email Address
            </Label>
            <Input
              id="email"
              value={userProfile.email || ""}
              type="email"
              disabled
              data-testid="input-email"
            />
          </div>

          {/* Account Type */}
          <div className="space-y-2">
            <Label htmlFor="auth-method">Authentication Method</Label>
            <Input
              id="auth-method"
              value={user.providerData[0]?.providerId === "google.com" ? "Google OAuth" : "Email & Password"}
              disabled
              data-testid="input-auth-method"
            />
          </div>
        </CardContent>
      </Card>

      {/* Member Since */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Status</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Member since {userProfile.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : "Recently"}
          </p>
        </CardContent>
      </Card>

      {/* Back Button */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => setLocation("/dashboard")}
          data-testid="button-back-to-dashboard"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
