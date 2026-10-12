import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import {
  X,
  ShieldAlert,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Gift,
  Ban,
  PhoneCall,
  Sparkles,
  ExternalLink,
} from "lucide-react"
import type { CustomerQuickViewData } from "@/types/customer"
import { customersService } from "@/services/customers"
import { ApiError } from "@/services/api"
import { formatINR, formatCompactINR, cn } from "@/lib/utils"
import { LoanDetailsDrawer } from "@/components/LoanDetailsDrawer"

interface CustomerQuickViewDrawerProps {
  customerId: string | null
  onClose: () => void
  onActionComplete?: (customerId: string) => void
}

export function CustomerQuickViewDrawer({
  customerId,
  onClose,
  onActionComplete,
}: CustomerQuickViewDrawerProps) {
  const navigate = useNavigate()
  const [data, setData] = useState<CustomerQuickViewData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<"WHO" | "WHY" | "WHAT">("WHO")
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null)
  const [outcomeLogged, setOutcomeLogged] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const isProgrammaticScrollRef = useRef(false)
  const scrollTimeoutRef = useRef<number | null>(null)

  const scrollToSection = (id: string, tab: "WHO" | "WHY" | "WHAT") => {
    setActiveTab(tab)
    isProgrammaticScrollRef.current = true

    if (scrollTimeoutRef.current) {
      window.clearTimeout(scrollTimeoutRef.current)
    }

    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    // Release lock once the smooth scroll has finished animating
    scrollTimeoutRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false
    }, 700)
  }

  // Sync active pill only when user scrolls manually through the drawer
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container || !data) return

    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) return

      const whyEl = document.getElementById("section-why")
      const whatEl = document.getElementById("section-what")

      if (!whyEl || !whatEl) return

      const containerTop = container.getBoundingClientRect().top
      const whatTop = whatEl.getBoundingClientRect().top - containerTop
      const whyTop = whyEl.getBoundingClientRect().top - containerTop

      if (whatTop <= 90) {
        setActiveTab("WHAT")
      } else if (whyTop <= 90) {
        setActiveTab("WHY")
      } else {
        setActiveTab("WHO")
      }
    }

    container.addEventListener("scroll", handleScroll, { passive: true })
    return () => {
      container.removeEventListener("scroll", handleScroll)
      if (scrollTimeoutRef.current) {
        window.clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [data])

  useEffect(() => {
    if (!customerId) {
      setData(null)
      setError(null)
      setOutcomeLogged(false)
      return
    }

    let isMounted = true
    setLoading(true)
    setError(null)
    setOutcomeLogged(false)
    setActiveTab("WHO")

    customersService
      .getQuickView(customerId)
      .then((res) => {
        if (isMounted) {
          setData(res)
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err instanceof ApiError ? err.detail : err.message || "Failed to load customer quick view details.")
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [customerId])

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  if (!customerId) return null

  const copyOpener = () => {
    if (data?.what.conversation_guidance?.suggested_opener) {
      navigator.clipboard.writeText(data.what.conversation_guidance.suggested_opener)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleLogOutcome = () => {
    setOutcomeLogged(true)
    if (onActionComplete && customerId) {
      setTimeout(() => {
        onActionComplete(customerId)
        onClose()
      }, 1200)
    }
  }

  // Derive initials
  const initials = (data?.who?.customer_name || customerId)
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()

  const riskLevel = data?.why?.risk_level || "Medium Risk"
  const isCritical = riskLevel.toLowerCase().includes("critical")
  const isHigh = riskLevel.toLowerCase().includes("high")

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-2xl bg-card border-l border-border shadow-2xl flex flex-col justify-between overflow-hidden">
          {/* Top Bar Header */}
          <div className="p-6 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  onClick={() => {
                    onClose()
                    navigate(`/customers/${encodeURIComponent(customerId)}`)
                  }}
                  className={cn(
                    "size-12 rounded-xl flex items-center justify-center text-sm font-bold shadow-xs shrink-0 cursor-pointer hover:opacity-85 transition",
                    isCritical
                      ? "bg-danger/15 text-danger border border-danger/30"
                      : isHigh
                      ? "bg-warning/15 text-warning-foreground border border-warning/30"
                      : "bg-primary/15 text-primary border border-primary/30"
                  )}
                  title="Open full customer profile page"
                >
                  {initials}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => {
                        onClose()
                        navigate(`/customers/${encodeURIComponent(customerId)}`)
                      }}
                      className="text-lg font-bold text-foreground tracking-tight hover:text-primary transition text-left cursor-pointer flex items-center gap-1.5 group"
                      title="Open full customer profile page"
                    >
                      <span className="group-hover:underline underline-offset-2">
                        {data?.who?.customer_name || customerId}
                      </span>
                      <ExternalLink className="size-4 opacity-50 group-hover:opacity-100 transition shrink-0 text-primary" />
                    </button>
                    {data && (
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border",
                          isCritical
                            ? "bg-danger/10 text-danger border-danger/30"
                            : isHigh
                            ? "bg-warning/10 text-warning-foreground border-warning/30"
                            : "bg-primary/10 text-primary border-primary/30"
                        )}
                      >
                        {riskLevel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {data
                      ? `${data.who.customer_group} • ${data.who.industry || data.who.customer_type} • ${
                          data.who.primary_loan?.loan_product || "Commercial Facility"
                        } • ${formatCompactINR(data.who.total_exposure)}`
                      : "Loading customer profile..."}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer"
                title="Close drawer (Esc)"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Quick Navigation Jump Pills */}
            {data && (
              <div className="flex items-center gap-1.5 mt-5 border-t border-border/60 pt-3 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => scrollToSection("section-who", "WHO")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 select-none",
                    activeTab === "WHO"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors",
                      activeTab === "WHO"
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-primary/10 text-primary"
                    )}
                  >
                    1
                  </span>
                  <span>Who (Profile & Loans)</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("section-why", "WHY")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 select-none",
                    activeTab === "WHY"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors",
                      activeTab === "WHY"
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-warning/20 text-warning-foreground"
                    )}
                  >
                    2
                  </span>
                  <span>Why ({data.why.signals_count} Signals)</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("section-what", "WHAT")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 select-none",
                    activeTab === "WHAT"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors",
                      activeTab === "WHAT"
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-success/20 text-success"
                    )}
                  >
                    3
                  </span>
                  <span>What (Action & Script)</span>
                </button>
              </div>
            )}
          </div>

          {/* Body Content - Continuous Full Scroll */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
            {loading && (
              <div className="py-24 text-center space-y-3">
                <div className="inline-block size-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
                <p className="text-sm font-medium text-muted-foreground">
                  Running Signal Diagnostics from Frappe NBFC...
                </p>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-danger/30 bg-danger/10 p-5 text-sm text-danger flex items-start gap-3">
                <AlertTriangle className="size-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold">Unable to evaluate customer signals</h4>
                  <p className="text-xs text-danger/80 mt-1">{error}</p>
                </div>
              </div>
            )}

            {!loading && data && (
              <>
                {/* Immediate Signal Callout */}
                <div className="rounded-xl border border-border bg-muted/30 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg shrink-0",
                        isCritical ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning-foreground"
                      )}
                    >
                      <ShieldAlert className="size-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Primary Alert
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3" />
                          {data.what.recommended_action.timeframe}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-foreground mt-0.5">
                        {data.why.primary_signal}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 uppercase tracking-wider",
                      data.scores.urgency_level === "IMMEDIATE"
                        ? "bg-danger/10 text-danger border border-danger/20"
                        : "bg-warning/10 text-warning-foreground border border-warning/20"
                    )}
                  >
                    {data.scores.urgency_level}
                  </span>
                </div>

                {/* SECTION 1: WHO (Profile & Exposure) */}
                <div id="section-who" className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs scroll-mt-2">
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-foreground uppercase tracking-wide">
                        <span className="size-5 rounded-md bg-primary/10 text-primary flex items-center justify-center text-xs">
                          1
                        </span>
                        <span>WHO — Customer Profile & Exposure</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Total Disbursed</span>
                        <p className="text-base font-bold text-foreground mt-1">
                          {formatCompactINR(data.who.total_exposure)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Customer Type</span>
                        <p className="text-sm font-semibold text-foreground mt-1 truncate">
                          {data.who.customer_type}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Market Segment</span>
                        <p className="text-sm font-semibold text-foreground mt-1 truncate">
                          {data.who.market_segment}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Territory</span>
                        <p className="text-sm font-semibold text-foreground mt-1 truncate">
                          {data.who.territory}
                        </p>
                      </div>
                    </div>

                    {/* Loan Facilities List */}
                    <div className="space-y-2 pt-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Active Contracts
                      </h4>
                      <div className="space-y-2">
                        {data.who.loans.map((loan) => (
                          <div
                            key={loan.name}
                            onClick={() => setSelectedLoanId(loan.name)}
                            className="rounded-xl border border-border p-3.5 flex items-center justify-between hover:bg-muted/30 hover:border-primary/50 transition text-xs cursor-pointer group"
                            title="Click to view complete loan facility details"
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-primary group-hover:underline underline-offset-2 flex items-center gap-1">
                                  {loan.name}
                                  <ExternalLink className="size-2.5 opacity-40 group-hover:opacity-100 transition" />
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-medium">
                                  {loan.loan_product}
                                </span>
                                {(loan.is_npa === 1 || loan.manual_npa === 1) && (
                                  <span className="px-1.5 py-0.5 rounded bg-danger/10 text-danger text-[10px] font-bold">
                                    NPA
                                  </span>
                                )}
                              </div>
                              <p className="text-muted-foreground">
                                Disbursed: {formatINR(loan.disbursed_amount)} • Status: {loan.status}
                              </p>
                            </div>
                            <div className="text-right">
                              <span
                                className={cn(
                                  "font-semibold",
                                  (loan.days_past_due || 0) > 0 ? "text-danger" : "text-success"
                                )}
                              >
                                {(loan.days_past_due || 0) > 0
                                  ? `${loan.days_past_due} DPD`
                                  : "Current"}
                              </span>
                              {loan.rate_of_interest && (
                                <p className="text-muted-foreground text-[11px]">
                                  {loan.rate_of_interest}% p.a.
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                {/* SECTION 2: WHY (Signals & Risk Diagnostics) */}
                <div id="section-why" className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs scroll-mt-2">
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-foreground uppercase tracking-wide">
                        <span className="size-5 rounded-md bg-warning/15 text-warning-foreground flex items-center justify-center text-xs">
                          2
                        </span>
                        <span>WHY — Diagnostic Signals & Scoring</span>
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground">
                        Health Score: {data.scores.health_score}/100
                      </span>
                    </div>

                    {/* Scores Metric Rollup */}
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Priority Score</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-xl font-bold text-foreground">
                            {data.scores.priority_score}
                          </span>
                          <span className="text-muted-foreground text-[10px]">/ 100</span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Signal Score</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-xl font-bold text-danger">
                            {data.scores.signal_score}
                          </span>
                          <span className="text-muted-foreground text-[10px]">/ 100</span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-border p-3 bg-muted/20">
                        <span className="text-muted-foreground">Customer Value</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-xl font-bold text-primary">
                            {data.scores.value_score}
                          </span>
                          <span className="text-muted-foreground text-[10px]">/ 100</span>
                        </div>
                      </div>
                    </div>

                    {/* Family Caps Breakdown */}
                    <div className="rounded-xl border border-border/60 bg-muted/10 p-3 space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Signal Family Breakdown
                      </span>
                      <div className="grid grid-cols-3 gap-2 text-[11px]">
                        <div className="flex justify-between p-2 rounded-lg bg-card border border-border/60">
                          <span className="text-muted-foreground">Repayment</span>
                          <span className="font-semibold text-foreground">
                            {data.why.family_scores.repayment} / {data.why.family_scores.caps.REPAYMENT}
                          </span>
                        </div>
                        <div className="flex justify-between p-2 rounded-lg bg-card border border-border/60">
                          <span className="text-muted-foreground">Loan Health</span>
                          <span className="font-semibold text-foreground">
                            {data.why.family_scores.loan_health} / {data.why.family_scores.caps.LOAN_HEALTH}
                          </span>
                        </div>
                        <div className="flex justify-between p-2 rounded-lg bg-card border border-border/60">
                          <span className="text-muted-foreground">Service</span>
                          <span className="font-semibold text-foreground">
                            {data.why.family_scores.service} / {data.why.family_scores.caps.SERVICE}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Active Signals List */}
                    <div className="space-y-2.5 pt-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Active Risk Drivers ({data.why.signals.length})
                      </h4>
                      {data.why.signals.length === 0 ? (
                        <div className="p-4 rounded-xl border border-success/30 bg-success/10 text-success text-xs flex items-center gap-2">
                          <CheckCircle2 className="size-4 shrink-0" />
                          <span>No negative signals detected. All facilities are performing normally.</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {data.why.signals.map((sig, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-border p-3.5 bg-card hover:bg-muted/10 transition space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={cn(
                                      "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                                      sig.severity === "CRITICAL"
                                        ? "bg-danger/15 text-danger border border-danger/30"
                                        : sig.severity === "HIGH"
                                        ? "bg-warning/15 text-warning-foreground border border-warning/30"
                                        : "bg-muted text-muted-foreground"
                                    )}
                                  >
                                    {sig.severity}
                                  </span>
                                  <span className="text-xs font-semibold text-foreground">
                                    {sig.summary}
                                  </span>
                                </div>
                                <span className="text-xs font-bold text-muted-foreground">
                                  +{sig.score} pts
                                </span>
                              </div>

                              {/* Evidence breakdown */}
                              {sig.evidence && Object.keys(sig.evidence).length > 0 && (
                                <div className="rounded-lg bg-muted/30 p-2 text-[11px] text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 font-mono">
                                  {Object.entries(sig.evidence).map(([k, v]) => (
                                    <span key={k}>
                                      <span className="text-muted-foreground/70">{k}:</span>{" "}
                                      <span className="font-semibold text-foreground">
                                        {Array.isArray(v) ? v.join(", ") : String(v)}
                                      </span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                {/* SECTION 3: WHAT (Recommended Action & Conversation Guidance) */}
                <div id="section-what" className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs scroll-mt-2">
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-foreground uppercase tracking-wide">
                        <span className="size-5 rounded-md bg-success/15 text-success flex items-center justify-center text-xs">
                          3
                        </span>
                        <span>WHAT — Action & Conversation Guidance</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                        <Sparkles className="size-3.5" />
                        AI Copilot Playbook
                      </span>
                    </div>

                    {/* Action summary badge */}
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                          Recommended Move
                        </span>
                        <h4 className="text-base font-bold text-foreground mt-0.5">
                          {data.what.recommended_action.label}
                        </h4>
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs shadow-xs">
                        <Clock className="size-3.5" />
                        {data.what.recommended_action.timeframe}
                      </span>
                    </div>

                    {/* SUGGESTED OPENER */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Suggested Opener
                        </span>
                        <button
                          onClick={copyOpener}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="size-3.5 text-success" />
                              <span className="text-success">Copied to clipboard</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3.5" />
                              <span>Copy Opener</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/20 p-4 text-xs italic text-foreground leading-relaxed">
                        {data.what.conversation_guidance.suggested_opener}
                      </div>
                    </div>

                    {/* TALKING POINTS */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Strategic Talking Points
                      </span>
                      <ul className="space-y-2">
                        {data.what.conversation_guidance.talking_points.map((pt, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-foreground leading-relaxed"
                          >
                            <CheckCircle2 className="size-4 text-success shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* OFFER TO LEAD WITH (Green box) */}
                    <div className="rounded-xl border border-success/30 bg-success/10 p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-success font-bold text-xs uppercase tracking-wider">
                        <Gift className="size-4" />
                        <span>Offer To Lead With</span>
                      </div>
                      <p className="text-xs font-medium text-foreground leading-relaxed pl-6">
                        {data.what.conversation_guidance.offer_to_lead_with}
                      </p>
                    </div>

                    {/* AVOID (Red box) */}
                    <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-danger font-bold text-xs uppercase tracking-wider">
                        <Ban className="size-4" />
                        <span>Strictly Avoid</span>
                      </div>
                      <p className="text-xs font-medium text-foreground leading-relaxed pl-6">
                        {data.what.conversation_guidance.avoid}
                      </p>
                    </div>
                  </div>
              </>
            )}
          </div>

          {/* Footer Action Buttons */}
          <div className="p-4 border-t border-border bg-card/95 backdrop-blur-md flex items-center justify-between gap-2.5 sticky bottom-0 z-10">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-border text-foreground hover:bg-muted/60 text-xs font-semibold transition cursor-pointer"
            >
              Snooze
            </button>
            <button
              onClick={handleLogOutcome}
              disabled={outcomeLogged}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer",
                outcomeLogged
                  ? "bg-success text-success-foreground"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              )}
            >
              {outcomeLogged ? (
                <>
                  <Check className="size-4" />
                  <span>Interaction Logged Successfully</span>
                </>
              ) : (
                <>
                  <PhoneCall className="size-4" />
                  <span>Log Outreach & Complete</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Complete Loan Details Drawer */}
      <LoanDetailsDrawer
        loanId={selectedLoanId}
        isOpen={!!selectedLoanId}
        onClose={() => setSelectedLoanId(null)}
      />
    </div>
  )
}
