import { Toaster } from "@/lib/ui/toaster";
import { Toaster as Sonner } from "@/lib/ui/sonner";
import { TooltipProvider } from "@/lib/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "@/features/auth/context/AuthContext";
import { TourGuideProvider } from "@/lib/contexts/TourGuideContext";

import AppRoutes from "@/app/routes/AppRoutes";

const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TourGuideProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner richColors />
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </TourGuideProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
