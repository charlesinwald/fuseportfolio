"use client"

import type { Holding, ChartTooltipContext } from "@/types"
import { Pie } from "react-chartjs-2"
import { BarChart3, PieChart } from "lucide-react"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"

ChartJS.register(ArcElement, Tooltip, Legend)

interface HoldingsTableProps {
  holdings: Holding[]
  totalAssets: number
}

export default function HoldingsTable({ holdings, totalAssets }: HoldingsTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  // Group holdings by sector for pie chart
  const sectorData = holdings.reduce(
    (acc, holding) => {
      acc[holding.sector] = (acc[holding.sector] || 0) + holding.weight
      return acc
    },
    {} as Record<string, number>,
  )

  const pieChartData = {
    labels: Object.keys(sectorData),
    datasets: [
      {
        data: Object.values(sectorData),
        backgroundColor: [
          "oklch(0.548 0.166 162.48)",
          "oklch(0.696 0.17 162.48)",
          "oklch(0.708 0.17 41.116)",
          "oklch(0.627 0.265 27.325)",
          "oklch(0.439 0.015 258.338)",
          "oklch(0.708 0.17 303.9)",
          "oklch(0.645 0.246 16.439)",
          "oklch(0.769 0.188 70.08)",
        ],
        borderWidth: 3,
        borderColor: "#ffffff",
        hoverBorderWidth: 4,
      },
    ],
  }

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "right" as const,
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 12,
            weight: 500 as const,
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#374151",
        bodyColor: "#6B7280",
        borderColor: "#E5E7EB",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: (context: ChartTooltipContext) => {
            const label = context.label || ""
            const value = typeof context.parsed === 'number' ? context.parsed : context.parsed.y
            return `${label}: ${value.toFixed(1)}%`
          },
        },
      },
    },
  }

  return (
    <div className="space-y-6">
      {/* Sector Allocation Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <PieChart className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
              Sector Allocation
            </h3>
          </div>
          <div className="text-sm text-muted-foreground">{Object.keys(sectorData).length} sectors</div>
        </div>
        <div className="flex justify-center">
          <div style={{ maxWidth: "400px", maxHeight: "300px" }}>
            <Pie data={pieChartData} options={pieOptions} />
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-accent/10 rounded-lg">
              <BarChart3 className="h-5 w-5 text-accent" />
            </div>
            <h3 className="text-xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">Holdings</h3>
          </div>
          <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
            Total Assets: {formatCurrency(totalAssets)}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Symbol
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Sector
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Shares
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Market Value
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Weight
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {holdings.map((holding) => (
                <tr key={holding.ticker} className="hover:bg-muted/30 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-foreground font-mono">{holding.ticker}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-foreground max-w-xs truncate font-medium">{holding.company_name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-muted/50 text-muted-foreground border border-border/50">
                      {holding.sector}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-mono">
                    {holding.shares.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-mono">
                    ${holding.current_price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium">
                    {formatCurrency(holding.market_value)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="text-sm font-semibold text-foreground">{holding.weight.toFixed(2)}%</div>
                      <div className="w-20 bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(holding.weight, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-muted/30 rounded-xl border border-border/50">
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
              {holdings.length}
            </div>
            <div className="text-sm text-muted-foreground font-medium">Total Holdings</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
              {Object.keys(sectorData).length}
            </div>
            <div className="text-sm text-muted-foreground font-medium">Sectors</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">
              {holdings[0]?.weight.toFixed(1)}%
            </div>
            <div className="text-sm text-muted-foreground font-medium">Largest Position</div>
          </div>
        </div>
      </div>
    </div>
  )
}
