import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/lib/theme-provider";
import { ProtectedRoute } from "@/components/protected-route";
import { AppSidebar } from "@/components/app-sidebar";
import { Navbar } from "@/components/navbar";

import Login from "@/pages/login";
import Signup from "@/pages/signup";
import Dashboard from "@/pages/dashboard";
import SubjectWorkspace from "@/pages/subject";
import Progress from "@/pages/progress";
import FocusHelp from "@/pages/focus-help";
import TimeManagement from "@/pages/time-management";
import TodoList from "@/pages/todo-list";
import DeadlineCalendar from "@/pages/deadline-calendar";
import FlashCards from "@/pages/flash-cards";
import FlipClock from "@/pages/flip-clock";
import FlipTimer from "@/pages/flip-timer";
import FlipAlarm from "@/pages/flip-alarm";
import AIChat from "@/pages/ai-chat";
import AIHelp from "@/pages/ai-help";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      {/* Redirect root to dashboard if logged in, otherwise to login */}
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>

      {/* Auth pages */}
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />

      {/* Protected pages with layout */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/subject/:id">
        <ProtectedRoute>
          <DashboardLayout>
            <SubjectWorkspace />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/progress">
        <ProtectedRoute>
          <DashboardLayout>
            <Progress />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/focus-help">
        <ProtectedRoute>
          <DashboardLayout>
            <FocusHelp />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/time-management">
        <ProtectedRoute>
          <DashboardLayout>
            <TimeManagement />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/todo-list">
        <ProtectedRoute>
          <DashboardLayout>
            <TodoList />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/deadline-calendar">
        <ProtectedRoute>
          <DashboardLayout>
            <DeadlineCalendar />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/flash-cards">
        <ProtectedRoute>
          <DashboardLayout>
            <FlashCards />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/ai-chat">
        <ProtectedRoute>
          <DashboardLayout>
            <AIChat />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/ai-help">
        <ProtectedRoute>
          <DashboardLayout>
            <AIHelp />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/flip-clock" component={FlipClock} />
      <Route path="/flip-timer" component={FlipTimer} />
      <Route path="/flip-alarm" component={FlipAlarm} />

      <Route path="/profile">
        <ProtectedRoute>
          <DashboardLayout>
            <Profile />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <ThemeProvider>
            <Toaster />
            <Router />
          </ThemeProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
