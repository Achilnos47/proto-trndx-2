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
import Trends from "@/pages/trends";
import Sources from "@/pages/sources";
import Analytics from "@/pages/analytics";
import Tags from "@/pages/tags";
import Collaboration from "@/pages/collaboration";
import BoardDetail from "@/pages/board-detail";
import ResponsiveSidebar from "@/components/layout/responsive-sidebar";
import OnboardingWizard from "@/components/onboarding/wizard";
import { useState, useEffect } from "react";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Close sidebar on mobile by default
      if (mobile) {
        setIsSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  
  return (
    <div className="flex min-h-screen bg-background">
      {/* Only render sidebar in layout on desktop */}
      {!isMobile && (
        <ResponsiveSidebar isOpen={true} onToggle={() => {}} />
      )}
      
      {/* Mobile sidebar rendered outside flex layout */}
      {isMobile && (
        <ResponsiveSidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />
      )}
      
      {/* Main content - full width on mobile, with left margin on desktop */}
      <main className={`
        flex-1 overflow-y-auto
        ${isMobile ? 'w-full' : 'ml-0'} 
        md:ml-0
      `}>
        <div className="w-full h-full">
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
