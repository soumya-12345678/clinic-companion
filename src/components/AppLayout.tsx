import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Outlet } from "react-router-dom";
import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Medicine, getStockStatus } from "@/data/dummyData";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppLayout() {
  // Fetch medicines dynamically for the notification bell
  const { data: medicines = [] } = useQuery({
    queryKey: ["medicines"],
    queryFn: api.getMedicines,
  });

  // Calculate stock alerts
  const lowStockAlerts = medicines.filter(
    (m: Medicine) => getStockStatus(m.remainingStock, m.totalQuantity) === "red"
  );
  const mediumStockAlerts = medicines.filter(
    (m: Medicine) => getStockStatus(m.remainingStock, m.totalQuantity) === "yellow"
  );
  
  const totalAlerts = lowStockAlerts.length + mediumStockAlerts.length;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b bg-card px-4 shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span className="text-sm font-medium text-muted-foreground">Bhrami Clinic</span>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Notifications Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="relative p-2 rounded-lg hover:bg-secondary transition-colors outline-none">
                    <Bell className="h-4.5 w-4.5 text-muted-foreground" />
                    {totalAlerts > 0 && (
                      <span className="absolute top-1.5 right-1.5 h-3.5 w-3.5 flex items-center justify-center rounded-full bg-danger text-[9px] font-bold text-white border-2 border-card">
                        {totalAlerts}
                      </span>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuLabel>
                    Stock Alerts ({totalAlerts})
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div className="max-h-[300px] overflow-y-auto">
                    {totalAlerts === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No pending alerts.
                      </div>
                    ) : (
                      <>
                        {/* Render Red (Low) Alerts First */}
                        {lowStockAlerts.map((m: Medicine) => (
                          <DropdownMenuItem key={m.id} className="flex flex-col items-start focus:bg-danger/10 cursor-default">
                            <span className="font-semibold text-danger">{m.name}</span>
                            <span className="text-xs text-muted-foreground">
                              Critically Low: Only {m.remainingStock} left
                            </span>
                          </DropdownMenuItem>
                        ))}
                        {/* Render Yellow (Medium) Alerts Second */}
                        {mediumStockAlerts.map((m: Medicine) => (
                          <DropdownMenuItem key={m.id} className="flex flex-col items-start focus:bg-warning/10 cursor-default">
                            <span className="font-semibold text-warning">{m.name}</span>
                            <span className="text-xs text-muted-foreground">
                              Medium Stock: {m.remainingStock} left
                            </span>
                          </DropdownMenuItem>
                        ))}
                      </>
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-xs font-semibold text-primary-foreground">PK</span>
                </div>
                <span className="text-sm font-medium text-foreground hidden sm:inline-block">
                  Dr. Pranesh Kulkarni
                </span>
              </div>
            </div>
          </header>
          
          <main className="flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}