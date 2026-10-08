import { LifeBuoy, Mail, MessageSquare } from "lucide-react"

export function SupportPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Help & Copilot Support
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Documentation, IT support, and troubleshooting for the RM Copilot platform.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <LifeBuoy className="size-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-foreground font-semibold">
            <MessageSquare className="size-4 text-primary" />
            <span>AI Copilot Assistance</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Faro is designed to proactively surface at-risk borrowers, upcoming foreclosures, and loan renewal opportunities. If an account requires manual verification, you can flag it from the upcoming Call Cockpit.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-foreground font-semibold">
            <Mail className="size-4 text-primary" />
            <span>Technical Escalation</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            For API issues, database synchronization questions, or permissions escalation, contact the bank IT and NBFC systems administrator.
          </p>
        </div>
      </div>
    </div>
  )
}
