import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Sparkles, User, Palette, LogOut } from "lucide-react";
import { useState } from "react";
import { ThemeSelector } from "./theme-selector";
import { useLocation } from "wouter";

export function Navbar() {
  const { userProfile, signOut } = useAuth();
  const [, setLocation] = useLocation();
  const [showThemeSelector, setShowThemeSelector] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setLocation("/login");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      <header className="flex items-center justify-between h-14 px-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <SidebarTrigger data-testid="button-sidebar-toggle" />
          <div className="flex items-center gap-2" data-testid="app-logo">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg hidden sm:inline">StudyAI</span>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              data-testid="button-profile-menu"
            >
              <Avatar className="h-9 w-9 border-2 border-primary/20 hover-elevate active-elevate-2 cursor-pointer">
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {userProfile?.displayName ? getInitials(userProfile.displayName) : "U"}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{userProfile?.displayName || "User"}</p>
                <p className="text-xs text-muted-foreground">{userProfile?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setLocation("/profile")}
              data-testid="menu-profile"
            >
              <User className="w-4 h-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setShowThemeSelector(true)}
              data-testid="menu-themes"
            >
              <Palette className="w-4 h-4" />
              Themes
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-destructive focus:text-destructive"
              data-testid="menu-logout"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <ThemeSelector open={showThemeSelector} onOpenChange={setShowThemeSelector} />
    </>
  );
}
