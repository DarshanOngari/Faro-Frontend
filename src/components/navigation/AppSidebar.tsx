import { NavLink } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"
import {
  Compass,
  LayoutDashboard,
  PieChart,
  Users,
  Settings,
  LifeBuoy,
  LogOut,
  X,
} from "lucide-react"

interface AppSidebarProps {
  onItemClick?: () => void
  onClose?: () => void
  className?: string
}

const workspaceLinks = [
  { to: "/dashboard", label: "RM Dashboard", icon: LayoutDashboard },
  { to: "/portfolio", label: "Portfolio Health", icon: PieChart },
]

const generalLinks = [
  { to: "/loans", label: "Loans", icon: Users },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/support", label: "Help & Support", icon: LifeBuoy },
]

export function AppSidebar({ onItemClick, onClose, className }: AppSidebarProps) {
  const { user, logout } = useAuth()
  const initial = (user?.full_name || user?.email || "RM").charAt(0).toUpperCase()

  return (
    <aside
      className={cn(
        "flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground h-full border-r border-sidebar-border select-none",
        className,
      )}
    >
      {/* Brand Header */}
      <div className="flex shrink-0 items-center justify-between px-5 py-5 border-b border-sidebar-border/40">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-bold shadow-xs">
            <Compass className="size-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">Faro</p>
            <p className="text-[11px] text-sidebar-foreground/60 font-medium">RM Copilot</p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition md:hidden cursor-pointer"
            title="Close navigation menu"
            aria-label="Close navigation menu"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex flex-1 flex-col gap-1 px-3 py-3 overflow-y-auto" aria-label="Primary">
        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
          Workspace
        </p>
        {workspaceLinks.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onItemClick}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-xs font-semibold"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )
              }
            >
              <Icon className="size-4.5 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
            </NavLink>
          )
        })}

        <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
          Core Operations
        </p>
        {generalLinks.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onItemClick}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-xs font-semibold"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )
              }
            >
              <Icon className="size-4.5 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* RM User Card & Logout */}
      <div className="shrink-0 m-3 space-y-3 rounded-xl bg-sidebar-accent/60 p-4 border border-sidebar-border/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary/25 text-xs font-bold text-sidebar-primary">
              {initial}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-semibold text-sidebar-foreground">
                {user?.full_name || "Relationship Manager"}
              </p>
              <p className="truncate text-[10px] text-sidebar-foreground/60">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 text-sidebar-foreground/50 hover:text-danger hover:bg-danger/10 rounded-md transition-colors cursor-pointer"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
