import { useState } from "react"
import { Outlet } from "react-router-dom"
import { AppSidebar } from "@/components/navigation/AppSidebar"
import { AppHeader } from "@/components/navigation/AppHeader"

export function AppLayout() {
  const [mobileNav, setMobileNav] = useState(false)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Desktop Sidebar (Fixed and persistent) */}
      <div className="hidden md:flex shrink-0 h-full">
        <AppSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 transition-opacity"
            onClick={() => setMobileNav(false)}
          />
          <div className="relative z-10 h-full">
            <AppSidebar onItemClick={() => setMobileNav(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        {/* Fixed Header */}
        <AppHeader onOpenMobileNav={() => setMobileNav(true)} />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl w-full mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
