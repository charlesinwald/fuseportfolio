"use client";

import type { FundSummary } from "@/types"
import { ChevronRight, TrendingUp, TrendingDown, Eye } from "lucide-react"
import { useRouter } from "next/navigation"

interface FundsTableProps {
  funds: FundSummary[]
}

export default function FundsTable({ funds }: FundsTableProps) {
  const router = useRouter()

  const formatCurrency = (amount: number) => {
    if (amount >= 1e9) {
      return `$${(amount / 1e9).toFixed(1)}B`
    } else if (amount >= 1e6) {
      return `$${(amount / 1e6).toFixed(1)}M`
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    const isPositive = value >= 0
    return (
      <div className={`flex items-center space-x-1 ${isPositive ? "text-chart-2" : "text-destructive"}`}>
        {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
        <span className="font-medium">{Math.abs(value).toFixed(2)}%</span>
      </div>
    )
  }

  const getFundTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      technology: "bg-primary/10 text-primary border-primary/20",
      healthcare: "bg-chart-2/10 text-chart-2 border-chart-2/20",
      growth: "bg-accent/10 text-accent border-accent/20",
      value: "bg-chart-4/10 text-chart-4 border-chart-4/20",
      balanced: "bg-muted text-muted-foreground border-border",
      income: "bg-chart-5/10 text-chart-5 border-chart-5/20",
    }
    return colors[type] || "bg-muted text-muted-foreground border-border"
  }

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
            Fund Performance
          </h2>
          <p className="text-muted-foreground mt-1">Track and analyze your investment funds</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Eye className="h-4 w-4" />
          <span>{funds.length} funds</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-border/50">
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Fund Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Assets
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                NAV
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Daily Return
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                YTD Return
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Holdings
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {funds.map((fund) => (
              <tr
                key={fund.fund_id}
                className="hover:bg-muted/30 cursor-pointer transition-all duration-200 group"
                onClick={() => router.push(`/funds/${fund.fund_id}`)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {fund.name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${getFundTypeColor(fund.fund_type)}`}
                  >
                    {fund.fund_type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                  {formatCurrency(fund.total_assets)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-foreground">
                  ${fund.current_nav.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{formatPercentage(fund.daily_return)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{formatPercentage(fund.ytd_return)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <span>{fund.holdings_count}</span>
                    <div className="w-8 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((fund.holdings_count / 50) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                  <ChevronRight className="h-5 w-5 group-hover:text-primary group-hover:translate-x-1 transition-all duration-200" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
