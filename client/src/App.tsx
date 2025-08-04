import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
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
  const [appState, setAppState] = useState<AppState>({ type: 'landing' });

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
        <Toaster />
        {renderContent()}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
