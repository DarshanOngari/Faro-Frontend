export interface DemandInput {
  name?: string
  loan?: string
  demand_date?: string
  demand_subtype?: string
  demand_amount?: number
  paid_amount?: number
  outstanding_amount?: number
}

export interface CombinedDemandGroup {
  key: string
  monthLabel: string
  dueDate: string
  loan: string
  demandType: string
  principalAmount: number
  interestAmount: number
  otherAmount: number
  demandAmount: number
  paidAmount: number
  outstandingAmount: number
  status: "Paid" | "Partially Paid" | "Unpaid"
  demandIds: string[]
}

export interface DemandTotals {
  totalDemanded: number
  totalDemandPaid: number
  totalDemandOutstanding: number
}

function formatDemandMonth(dateStr: string): string {
  if (!dateStr) return "Unknown Period"
  try {
    const [year, month] = dateStr.slice(0, 7).split("-")
    const d = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1)
    return d.toLocaleDateString("en-IN", { month: "short", year: "numeric" })
  } catch {
    return dateStr.slice(0, 7)
  }
}

export function consolidateMonthlyDemands(
  demands: DemandInput[] | undefined | null,
  defaultLoanName?: string
): CombinedDemandGroup[] {
  if (!demands || demands.length === 0) return []

  const groups: Record<string, CombinedDemandGroup> = {}

  demands.forEach((d) => {
    const rawDate = d.demand_date ? d.demand_date.split(" ")[0] : ""
    const yearMonth = rawDate ? rawDate.slice(0, 7) : "Unknown"
    const groupKey = `${d.loan || defaultLoanName || "General"}__${yearMonth}`

    if (!groups[groupKey]) {
      groups[groupKey] = {
        key: groupKey,
        monthLabel: formatDemandMonth(rawDate),
        dueDate: rawDate,
        loan: d.loan || defaultLoanName || "--",
        demandType: "Monthly EMI",
        principalAmount: 0,
        interestAmount: 0,
        otherAmount: 0,
        demandAmount: 0,
        paidAmount: 0,
        outstandingAmount: 0,
        status: "Unpaid",
        demandIds: [],
      }
    }

    const g = groups[groupKey]
    const sub = (d.demand_subtype || "").toLowerCase()
    const amt = Number(d.demand_amount) || 0
    const paid = Number(d.paid_amount) || 0
    const out = Number(d.outstanding_amount) || 0

    if (sub === "principal") {
      g.principalAmount += amt
    } else if (sub === "interest") {
      g.interestAmount += amt
    } else {
      g.otherAmount += amt
    }

    g.demandAmount += amt
    g.paidAmount += paid
    g.outstandingAmount += out
    if (d.name) {
      g.demandIds.push(d.name)
    }
  })

  return Object.values(groups)
    .map((g) => {
      let status: "Paid" | "Partially Paid" | "Unpaid" = "Unpaid"
      if (g.outstandingAmount <= 0.01) {
        status = "Paid"
      } else if (g.paidAmount > 0) {
        status = "Partially Paid"
      }
      return { ...g, status }
    })
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
}

export function calculateDemandTotals(
  demands: DemandInput[] | undefined | null
): DemandTotals {
  const list = demands || []
  return {
    totalDemanded: list.reduce((acc, d) => acc + (Number(d.demand_amount) || 0), 0),
    totalDemandPaid: list.reduce((acc, d) => acc + (Number(d.paid_amount) || 0), 0),
    totalDemandOutstanding: list.reduce((acc, d) => acc + (Number(d.outstanding_amount) || 0), 0),
  }
}
