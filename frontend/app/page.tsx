'use client'

import { useEffect, useState } from 'react';
import { DashboardData } from '@/types';
import { dashboardApi } from '@/lib/api';
import DashboardOverview from '@/components/DashboardOverview';
import FundsTable from '@/components/FundsTable';

export default function Home() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const data = await dashboardApi.getDashboard();
        setDashboardData(data);
        setError(null);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="card max-w-md mx-auto">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-2">⚠️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Connection Error
          </h3>
          <p className="text-gray-600">
            {error || 'Unable to load dashboard data'}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Make sure the backend API is running on port 8000
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Portfolio Dashboard
        </h1>
        <p className="text-gray-600">
          Monitor your funds performance and track key metrics
        </p>
      </div>
      
      <DashboardOverview data={dashboardData} />
      <FundsTable funds={dashboardData.fund_summaries} />
    </div>
  );
}