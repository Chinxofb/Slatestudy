import { Home, BookOpen, TrendingUp, Lightbulb, Clock, MessageSquare, HelpCircle, CheckSquare, Calendar, Layers } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Home",
    url: "/dashboard",
    icon: Home,
    testId: "link-home",
  },
  {
    title: "Progress",
    url: "/progress",
    icon: TrendingUp,
    testId: "link-progress",
  },
  {
    title: "Focus Help",
    url: "/focus-help",
    icon: Lightbulb,
    testId: "link-focus-help",
  },
  {
    title: "Time Management",
    url: "/time-management",
    icon: Clock,
    testId: "link-time-management",
  },
  {
    title: "Todo List",
    url: "/todo-list",
    icon: CheckSquare,
    testId: "link-todo-list",
  },
  {
    title: "Deadline Calendar",
    url: "/deadline-calendar",
    icon: Calendar,
    testId: "link-deadline-calendar",
  },
  {
    title: "Flash Cards",
    url: "/flash-cards",
    icon: Layers,
    testId: "link-flash-cards",
  },
  {
    title: "AI Chat",
    url: "/ai-chat",
    icon: MessageSquare,
    testId: "link-ai-chat",
  },
  {
    title: "AI Help",
    url: "/ai-help",
    icon: HelpCircle,
    testId: "link-ai-help",
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2 px-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60">
            <BookOpen className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">My Study Space</span>
            <span className="text-xs text-muted-foreground">Organize & Learn</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={item.testId}
                  >
                    <Link href={item.url} className="flex items-center gap-2">
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="text-xs text-muted-foreground text-center">
          Powered by AI
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
