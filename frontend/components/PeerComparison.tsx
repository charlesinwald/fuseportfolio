"use client"

import type { PeerComparison as PeerComparisonType } from "@/types"
import { TrendingUp, TrendingDown, Users, Award, BarChart3 } from "lucide-react"

interface PeerComparisonProps {
  peers: PeerComparisonType[]
}

export default function PeerComparison({ peers }: PeerComparisonProps) {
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

  const ourFund = peers.find((p) => p.fund_name.includes("Our Fund"))
  const competitorFunds = peers.filter((p) => !p.fund_name.includes("Our Fund"))

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
              Peer Comparison
            </h3>
            <p className="text-sm text-muted-foreground">Compare performance against similar funds</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <BarChart3 className="h-4 w-4" />
          <span>{peers.length} funds</span>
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
                YTD Return
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                1Y Return
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Expense Ratio
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Assets
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Sharpe Ratio
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {ourFund && (
              <tr className="bg-primary/5 border-l-4 border-primary">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <Award className="h-4 w-4 text-primary" />
                    <div className="text-sm font-bold text-primary">{ourFund.fund_name}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {formatPercentage(ourFund.ytd_return)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {formatPercentage(ourFund.one_year_return)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium font-mono">
                  {ourFund.expense_ratio.toFixed(2)}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium">
                  {formatCurrency(ourFund.total_assets)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium font-mono">
                  {ourFund.sharpe_ratio?.toFixed(2) || "N/A"}
                </td>
              </tr>
            )}
            {competitorFunds.map((peer, index) => {
              const outperformsOurFund = ourFund && peer.ytd_return > ourFund.ytd_return
              return (
                <tr key={peer.fund_id} className="hover:bg-muted/30 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-foreground">{peer.fund_name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-3">
                      {formatPercentage(peer.ytd_return)}
                      {outperformsOurFund && (
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-accent/10 text-accent rounded-full border border-accent/20">
                          Better
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{formatPercentage(peer.one_year_return)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-mono">
                    {peer.expense_ratio.toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium">
                    {formatCurrency(peer.total_assets)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-mono">
                    {peer.sharpe_ratio?.toFixed(2) || "N/A"}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {ourFund && (
        <div className="mt-6 p-6 bg-muted/30 rounded-xl border border-border/50">
          <h4 className="text-lg font-semibold text-foreground mb-4 font-[family-name:var(--font-work-sans)]">
            Performance Summary
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
                {peers.filter((p) => p.ytd_return > ourFund.ytd_return).length + 1}
              </div>
              <div className="text-sm text-muted-foreground">of {peers.length} (YTD Rank)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
                {(peers.reduce((sum, p) => sum + p.ytd_return, 0) / peers.length).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg YTD Return</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
                {(peers.reduce((sum, p) => sum + p.one_year_return, 0) / peers.length).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg 1Y Return</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
                {(peers.reduce((sum, p) => sum + p.expense_ratio, 0) / peers.length).toFixed(2)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg Expense Ratio</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
