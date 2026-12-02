import { useState, useRef, useEffect, useCallback } from "react"
import { NavLink } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  Compass,
  LayoutDashboard,
  Users,
  Settings,
  PanelLeftClose,
} from "lucide-react"

export interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
  children?: {
    to: string
    label: string
    icon?: React.ComponentType<{ className?: string }>
  }[]
}

interface AppSidebarProps {
  onItemClick?: () => void
  onClose?: () => void
  onToggleCollapse?: () => void
  className?: string
}

const navLinks: NavItem[] = [
  { to: "/dashboard", label: "RM Dashboard", icon: LayoutDashboard },
  { to: "/loans", label: "Loans", icon: Users },
  { to: "/settings", label: "Profile & Settings", icon: Settings },
]

export function AppSidebar({
  onItemClick,
  onClose,
  onToggleCollapse,
  className,
}: AppSidebarProps) {
  const handleCollapse = onToggleCollapse || onClose
  const navRef = useRef<HTMLElement>(null)
  const currentTargetRef = useRef<HTMLElement | null>(null)
  const hasEnteredRef = useRef(false)
  const leaveTimeoutRef = useRef<number | null>(null)

  const [highlight, setHighlight] = useState({
    top: 0,
    left: 0,
    width: 0,
    height: 0,
    opacity: 0,
  })
  const [isTransitioning, setIsTransitioning] = useState(false)

  // Move or initialize the highlight position based on the target element
  const updateHighlight = useCallback((target: HTMLElement) => {
    if (leaveTimeoutRef.current) {
      window.clearTimeout(leaveTimeoutRef.current)
      leaveTimeoutRef.current = null
    }

    const nav = navRef.current
    if (!nav) return

    const navRect = nav.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()

    const top = targetRect.top - navRect.top + nav.scrollTop
    const left = targetRect.left - navRect.left + nav.scrollLeft
    const width = targetRect.width
    const height = targetRect.height

    currentTargetRef.current = target

    if (!hasEnteredRef.current) {
      // First entry: place at the hovered link immediately, then fade in smoothly
      setHighlight({
        top,
        left,
        width,
        height,
        opacity: 1,
      })
      setIsTransitioning(false)

      requestAnimationFrame(() => {
        hasEnteredRef.current = true
        setIsTransitioning(true)
      })
    } else {
      // Subsequent movement: slide smoothly between links
      setHighlight({
        top,
        left,
        width,
        height,
        opacity: 1,
      })
    }
  }, [])

  // Smoothly hide the highlight when pointer leaves or focus blurs
  const handlePointerLeave = useCallback(() => {
    currentTargetRef.current = null
    setHighlight((prev) => ({ ...prev, opacity: 0 }))

    if (leaveTimeoutRef.current) {
      window.clearTimeout(leaveTimeoutRef.current)
    }

    leaveTimeoutRef.current = window.setTimeout(() => {
      hasEnteredRef.current = false
      setIsTransitioning(false)
    }, 200)
  }, [])

  // Pointer move handler with event delegation across all [data-sidebar-link] elements
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return

    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-sidebar-link]")
    if (target && navRef.current?.contains(target)) {
      if (currentTargetRef.current !== target) {
        updateHighlight(target)
      }
    }
  }

  // Recalculate or reset highlight on resize
  useEffect(() => {
    const handleResize = () => {
      if (currentTargetRef.current && navRef.current?.contains(currentTargetRef.current)) {
        updateHighlight(currentTargetRef.current)
      } else {
        handlePointerLeave()
      }
    }

    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
      if (leaveTimeoutRef.current) {
        window.clearTimeout(leaveTimeoutRef.current)
      }
    }
  }, [updateHighlight, handlePointerLeave])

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

        {/* Collapse Button (present only on sidebar header when opened, for both mobile & desktop) */}
        {handleCollapse && (
          <button
            onClick={handleCollapse}
            className="p-1.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition cursor-pointer"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="size-5" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav
        ref={navRef}
        className="relative flex flex-1 flex-col gap-1 px-3 py-4 overflow-y-auto"
        aria-label="Primary"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onBlur={(e) => {
          // If focus moved outside the nav container, hide highlight
          if (!navRef.current?.contains(e.relatedTarget as Node)) {
            handlePointerLeave()
          }
        }}
      >
        {/* Sliding Hover Highlight Pill */}
        <div
          className="pointer-events-none absolute rounded-lg bg-sidebar-accent/60 border border-sidebar-border/20 z-0"
          style={{
            top: 0,
            left: 0,
            transform: `translate3d(${highlight.left}px, ${highlight.top}px, 0)`,
            width: `${highlight.width}px`,
            height: `${highlight.height}px`,
            opacity: highlight.opacity,
            transition: isTransitioning
              ? "transform 200ms cubic-bezier(0.2, 0, 0, 1), width 200ms cubic-bezier(0.2, 0, 0, 1), height 200ms cubic-bezier(0.2, 0, 0, 1), opacity 150ms ease-out"
              : "opacity 150ms ease-out",
            willChange: isTransitioning ? "transform, width, height, opacity" : "opacity",
          }}
          aria-hidden="true"
        />

        {navLinks.map((item) => {
          const Icon = item.icon
          const hasChildren = Boolean(item.children && item.children.length > 0)

          return (
            <div key={item.to} className="flex flex-col">
              <NavLink
                to={item.to}
                onClick={onItemClick}
                data-sidebar-link="true"
                onFocus={(e) => updateHighlight(e.currentTarget)}
                className={({ isActive }) =>
                  cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sidebar-ring",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-xs font-semibold"
                      : "text-sidebar-foreground/70 hover:text-sidebar-foreground",
                  )
                }
              >
                <Icon className="relative z-10 size-4.5 shrink-0" />
                <span className="relative z-10 flex-1 text-left">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="relative z-10 rounded-full bg-sidebar-primary/20 px-2 py-0.5 text-[10px] font-semibold text-sidebar-primary">
                    {item.badge}
                  </span>
                )}
              </NavLink>

              {/* Nested submenu support */}
              {hasChildren && (
                <div className="flex flex-col gap-1 pl-6 pt-1">
                  {item.children?.map((child) => {
                    const ChildIcon = child.icon
                    return (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        onClick={onItemClick}
                        data-sidebar-link="true"
                        onFocus={(e) => updateHighlight(e.currentTarget)}
                        className={({ isActive }) =>
                          cn(
                            "relative flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sidebar-ring",
                            isActive
                              ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-xs font-semibold"
                              : "text-sidebar-foreground/70 hover:text-sidebar-foreground",
                          )
                        }
                      >
                        {ChildIcon && <ChildIcon className="relative z-10 size-3.5 shrink-0" />}
                        <span className="relative z-10 flex-1 text-left truncate">{child.label}</span>
                      </NavLink>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}


