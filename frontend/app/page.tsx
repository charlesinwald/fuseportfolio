"use client"

import { useEffect, useState } from "react"
import type { DashboardData, ApiError } from "@/types"
import { dashboardApi } from "@/lib/api"
import DashboardOverview from "@/components/DashboardOverview"
import FundsTable from "@/components/FundsTable"

export default function Home() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const data = await dashboardApi.getDashboard()
        setDashboardData(data)
        setError(null)
      } catch (err) {
        const apiError: ApiError = {
          message: "Failed to load dashboard data",
          code: "DASHBOARD_FETCH_ERROR"
        }
        setError(apiError)
        console.error("Dashboard error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-muted border-t-primary"></div>
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-pulse"></div>
        </div>
      </div>
    )
  }

  if (error || !dashboardData) {
    return (
      <div className="card max-w-md mx-auto text-center">
        <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Connection Error</h3>
        <p className="text-muted-foreground mb-4">{error?.message || "Unable to load dashboard data"}</p>
        <p className="text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
          Make sure the backend API is running on port 8000
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="text-center lg:text-left">
        <h1 className="text-4xl font-bold text-foreground mb-3 font-[family-name:var(--font-work-sans)] text-balance">
          Portfolio Dashboard
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Monitor your funds performance and track key metrics with real-time insights
        </p>
      </div>

      <DashboardOverview data={dashboardData} />
      <FundsTable funds={dashboardData.fund_summaries} />
    </div>
  )
}
