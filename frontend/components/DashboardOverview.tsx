"use client";

import type { DashboardData } from "@/types";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Briefcase,
  Award,
} from "lucide-react";

interface DashboardOverviewProps {
  data: DashboardData;
}

export default function DashboardOverview({ data }: DashboardOverviewProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatLargeCurrency = (amount: number) => {
    if (amount >= 1e9) {
      return `$${(amount / 1e9).toFixed(1)}B`;
    } else if (amount >= 1e6) {
      return `$${(amount / 1e6).toFixed(1)}M`;
    }
    return formatCurrency(amount);
  };

  const metrics = [
    {
      title: "Total AUM",
      value: formatLargeCurrency(data.total_aum),
      icon: DollarSign,
      color: "bg-primary/10 text-primary",
      trend: "+12.5%",
      trendUp: true,
    },
    {
      title: "Total Funds",
      value: data.total_funds.toString(),
      icon: Briefcase,
      color: "bg-accent/10 text-accent",
      trend: "+2",
      trendUp: true,
    },
    {
      title: "Best Performer",
      value: data.best_performer,
      icon: Award,
      color: "bg-chart-2/10 text-chart-2",
      trend: "+8.3%",
      trendUp: true,
    },
    {
      title: "Underperformer",
      value: data.worst_performer,
      icon: TrendingDown,
      color: "bg-destructive/10 text-destructive",
      trend: "-2.1%",
      trendUp: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        return (
          <div
            key={index}
            className="card group hover:scale-[1.02] transition-transform duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`p-3 rounded-xl ${metric.color} group-hover:scale-110 transition-transform duration-200`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex items-center space-x-1 text-sm">
                {metric.trendUp ? (
                  <TrendingUp className="h-4 w-4 text-chart-2" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-destructive" />
                )}
                <span
                  className={
                    metric.trendUp ? "text-chart-2" : "text-destructive"
                  }
                >
                  {metric.trend}
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">
                {metric.title}
              </p>
              <p className="text-2xl font-bold text-foreground font-[family-name:var(--font-work-sans)] truncate">
                {metric.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
