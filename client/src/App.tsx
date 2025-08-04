import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import Landing from "@/pages/landing";
import SecurityLogin from "@/pages/security-login";
import HomeownerLogin from "@/pages/homeowner-login";
import SecurityDashboard from "@/pages/security-dashboard";
import HomeownerDashboard from "@/pages/homeowner-dashboard";
import type { Homeowner } from "@shared/schema";

type AppState = 
  | { type: 'landing' }
  | { type: 'security-login' }
  | { type: 'homeowner-login' }
  | { type: 'security-dashboard'; user: { username: string; role: 'security' } }
  | { type: 'homeowner-dashboard'; user: Homeowner & { role: 'homeowner' } };

function App() {
  const [appState, setAppState] = useState<AppState>(() => {
    // Check for saved session
    const savedSession = localStorage.getItem('userSession');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        if (session.user && session.type) {
          return session;
        }
      } catch (error) {
        console.error('Invalid saved session:', error);
        localStorage.removeItem('userSession');
      }
    }
    return { type: 'landing' };
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  // Apply theme on load and changes
  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Save session whenever appState changes
  useEffect(() => {
    if (appState.type !== 'landing' && appState.type !== 'security-login' && appState.type !== 'homeowner-login') {
      localStorage.setItem('userSession', JSON.stringify(appState));
    } else {
      localStorage.removeItem('userSession');
    }
  }, [appState]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleUserTypeSelection = (userType: 'security' | 'homeowner') => {
    if (userType === 'security') {
      setAppState({ type: 'security-login' });
    } else {
      setAppState({ type: 'homeowner-login' });
    }
  };

  const handleBackToLanding = () => {
    setAppState({ type: 'landing' });
  };

  const handleSecurityLogin = (user: { username: string; role: 'security' }) => {
    setAppState({ type: 'security-dashboard', user });
  };

  const handleHomeownerLogin = (user: Homeowner & { role: 'homeowner' }) => {
    setAppState({ type: 'homeowner-dashboard', user });
  };

  const handleLogout = () => {
    localStorage.removeItem('userSession');
    setAppState({ type: 'landing' });
  };

  const renderContent = () => {
    switch (appState.type) {
      case 'landing':
        return <Landing onSelectUserType={handleUserTypeSelection} />;
      case 'security-login':
        return <SecurityLogin onLogin={handleSecurityLogin} onBack={handleBackToLanding} />;
      case 'homeowner-login':
        return <HomeownerLogin onLogin={handleHomeownerLogin} onBack={handleBackToLanding} />;
      case 'security-dashboard':
        return <SecurityDashboard user={appState.user} onLogout={handleLogout} />;
      case 'homeowner-dashboard':
        return <HomeownerDashboard user={appState.user} onLogout={handleLogout} />;
      default:
        return <Landing onSelectUserType={handleUserTypeSelection} />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="relative min-h-screen bg-background text-foreground">
          {/* Theme Toggle Button - Fixed position */}
          <Button
            onClick={toggleTheme}
            variant="outline"
            size="icon"
            className="fixed top-4 right-4 z-50 shadow-lg hover:shadow-xl transition-all duration-200"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
          
          <Toaster />
          {renderContent()}
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
