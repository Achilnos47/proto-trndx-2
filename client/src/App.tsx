import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { queryClient } from "./lib/queryClient";
import { useAuth } from "./hooks/use-auth";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import Register from "@/pages/register";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import Trends from "@/pages/trends";
import Sources from "@/pages/sources";
import Analytics from "@/pages/analytics";
import Tags from "@/pages/tags";
import Collaboration from "@/pages/collaboration";
import BoardDetail from "@/pages/board-detail";
import Settings from "@/pages/settings";
import Notes from "@/pages/notes";

import ResponsiveSidebar from "@/components/layout/responsive-sidebar";
import OnboardingWizard from "@/components/onboarding/wizard";
import { useState, useEffect, useRef } from "react";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const toggleSidebar = () => {
    // Debounce to prevent rapid double-toggles from touch events
    if (toggleTimeoutRef.current) {
      return; // Ignore if already pending
    }
    
    setIsSidebarOpen(prev => !prev);
    
    // Set a small timeout to prevent immediate re-toggling
    toggleTimeoutRef.current = setTimeout(() => {
      toggleTimeoutRef.current = null;
    }, 300);
  };
  
  return (
    <div className="min-h-screen w-full bg-background overflow-x-hidden flex flex-col md:flex-row">
      {/* Responsive sidebar component handles mobile/desktop logic */}
      <ResponsiveSidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />
      
      {/* Main content area */}
      <main className="flex-1 w-full overflow-x-hidden pt-0 md:pt-0">
        <div className="w-full h-full max-w-full overflow-x-hidden min-h-screen md:min-h-0">
          {children}
        </div>
      </main>
      {user && !user.onboarded && <OnboardingWizard />}
    </div>
  );
}

function Router() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-vibrant-red to-bright-yellow mx-auto mb-4 loading-pulse"></div>
          <p className="text-gray-300">Loading TrndX...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/register" component={Register} />
        <Route path="/forgot-password" component={ForgotPassword} />
        <Route path="/reset-password" component={ResetPassword} />
        <Route path="/" component={Login} />
        <Route component={Login} />
      </Switch>
    );
  }

  return (
    <AuthenticatedLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/trends" component={Trends} />
        <Route path="/sources" component={Sources} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/tags" component={Tags} />
        <Route path="/collaboration" component={Collaboration} />
        <Route path="/collaboration/boards/:id" component={BoardDetail} />
        <Route path="/notes" component={Notes} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </AuthenticatedLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
