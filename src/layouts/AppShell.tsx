import { Outlet } from "react-router-dom";
import { useState } from "react";
import { TopHeader } from "@/components/shell/TopHeader";
import { AppSidebar } from "@/components/shell/AppSidebar";
import { MobileTabBar } from "@/components/shell/MobileTabBar";
import { AIProvider } from "@/contexts/AIContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { RequireAuth } from "@/components/common/RequireAuth";
import { PlatformStatus } from "@/components/common/PlatformStatus";

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <RequireAuth>
      <AIProvider>
        <NotificationsProvider>
          <div className="min-h-screen bg-muted/30">
            <TopHeader collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
            <div className="flex">
              <AppSidebar collapsed={collapsed} />
              <main className="flex-1 min-w-0 pb-20 lg:pb-0">
                <Outlet />
              </main>
            </div>
            <MobileTabBar />
            <PlatformStatus />
          </div>
        </NotificationsProvider>
      </AIProvider>
    </RequireAuth>
  );
}
