import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import PatientsPage from "@/pages/PatientsPage";
import MedicinesPage from "@/pages/MedicinesPage";
import MedicineGivenPage from "@/pages/MedicineGivenPage";
import SearchPage from "@/pages/SearchPage";
import StockStatusPage from "@/pages/StockStatusPage";
import WhatsAppPage from "@/pages/WhatsAppPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/medicines" element={<MedicinesPage />} />
            <Route path="/medicine-given" element={<MedicineGivenPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/stock-status" element={<StockStatusPage />} />
            <Route path="/whatsapp" element={<WhatsAppPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
