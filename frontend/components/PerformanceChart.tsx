"use client"

import { useRef } from "react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"
import { Line } from "react-chartjs-2"
import type { PerformanceMetric, ChartTooltipContext } from "@/types"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface PerformanceChartProps {
  performance: PerformanceMetric[]
  title?: string
  height?: number
}

export default function PerformanceChart({ performance, title = "Performance", height = 300 }: PerformanceChartProps) {
  const chartRef = useRef<ChartJS<"line", number[], string>>(null)

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: 500 as const,
          },
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        mode: "index" as const,
        intersect: false,
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#374151",
        bodyColor: "#6B7280",
        borderColor: "#E5E7EB",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: (context: ChartTooltipContext) => {
            const label = context.dataset.label || ""
            const value = typeof context.parsed === 'number' ? context.parsed : context.parsed.y
            if (label.includes("NAV")) {
              return `${label}: $${value.toFixed(2)}`
            } else {
              return `${label}: ${value.toFixed(2)}%`
            }
          },
        },
      },
    },
    interaction: {
      mode: "nearest" as const,
      axis: "x" as const,
      intersect: false,
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: "Date",
          font: {
            size: 12,
            weight: 500 as const,
          },
        },
        type: "category" as const,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
      y: {
        display: true,
        title: {
          display: true,
          text: "NAV ($)",
          font: {
            size: 12,
            weight: 500 as const,
          },
        },
        position: "left" as const,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
      y1: {
        type: "linear" as const,
        display: true,
        position: "right" as const,
        title: {
          display: true,
          text: "Cumulative Return (%)",
          font: {
            size: 12,
            weight: 500 as const,
          },
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
  }

  const data = {
    labels: performance.map((p) => {
      const date = new Date(p.date)
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    }),
    datasets: [
      {
        label: "NAV",
        data: performance.map((p) => p.value),
        borderColor: "oklch(0.548 0.166 162.48)",
        backgroundColor: "oklch(0.548 0.166 162.48 / 0.1)",
        yAxisID: "y",
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "oklch(0.548 0.166 162.48)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
      },
      {
        label: "Cumulative Return",
        data: performance.map((p) => p.cumulative_return || 0),
        borderColor: "oklch(0.696 0.17 162.48)",
        backgroundColor: "oklch(0.696 0.17 162.48 / 0.1)",
        yAxisID: "y1",
        fill: false,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "oklch(0.696 0.17 162.48)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
      },
    ],
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-foreground font-[family-name:var(--font-work-sans)]">{title}</h3>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <div className="w-3 h-3 rounded-full bg-primary"></div>
          <span>Performance Trend</span>
        </div>
      </div>
      <div style={{ height: `${height}px` }} className="relative">
        <Line ref={chartRef} data={data} options={options} />
      </div>
    </div>
  )
}
