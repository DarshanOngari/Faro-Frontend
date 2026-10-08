import { PieChart, ShieldCheck } from "lucide-react"

export function PortfolioPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Portfolio Health & Risk Analytics
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Delinquency tracking, PAR (Portfolio At Risk), and prepayment hazard alerts.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <PieChart className="size-6" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Live Portfolio Analytics</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          This view will aggregate live DPD (Days Past Due), Loan Repayment histories, and retention indicators directly from Frappe NBFC Core.
        </p>
      </div>
    </div>
  )
}
