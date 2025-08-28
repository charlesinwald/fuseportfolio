'use client'

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Fund, PeerComparison as PeerComparisonType, ApiError } from '@/types';
import { dashboardApi } from '@/lib/api';
import PerformanceChart from '@/components/PerformanceChart';
import HoldingsTable from '@/components/HoldingsTable';
import PeerComparison from '@/components/PeerComparison';
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, DollarSign, User } from 'lucide-react';
import Link from 'next/link';

export default function FundDetail() {
  const params = useParams();
  const router = useRouter();
  const fundId = params.fundId as string;

  const [fund, setFund] = useState<Fund | null>(null);
  const [peers, setPeers] = useState<PeerComparisonType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (!fundId) return;

    const fetchFundData = async () => {
      try {
        setLoading(true);
        const [fundData, peersData] = await Promise.all([
          dashboardApi.getFund(fundId),
          dashboardApi.getFundPeers(fundId)
        ]);
        setFund(fundData);
        setPeers(peersData);
        setError(null);
      } catch (err) {
        const apiError: ApiError = {
          message: 'Failed to load fund data',
          code: 'FUND_FETCH_ERROR'
        };
        setError(apiError);
        console.error('Fund detail error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFundData();
  }, [fundId]);

  const formatCurrency = (amount: number) => {
    if (amount >= 1e9) {
      return `$${(amount / 1e9).toFixed(1)}B`;
    } else if (amount >= 1e6) {
      return `$${(amount / 1e6).toFixed(1)}M`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const isPositive = value >= 0;
    return (
      <span className={`flex items-center ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <TrendingUp className="h-5 w-5 mr-1" /> : <TrendingDown className="h-5 w-5 mr-1" />}
        {Math.abs(value).toFixed(2)}%
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !fund) {
    return (
      <div className="card max-w-md mx-auto">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-2">⚠️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Fund Not Found
          </h3>
          <p className="text-gray-600 mb-4">
            {error?.message || 'The requested fund could not be found'}
          </p>
          <Link href="/" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const latestPerformance = fund.performance[fund.performance.length - 1];
  const ytdPerformance = fund.performance.filter(p => 
    new Date(p.date).getFullYear() === new Date().getFullYear()
  );
  const ytdReturn = ytdPerformance.length > 1 
    ? ((ytdPerformance[ytdPerformance.length - 1].value - ytdPerformance[0].value) / ytdPerformance[0].value) * 100
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link 
            href="/"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{fund.name}</h1>
            <p className="text-gray-600 mt-1">{fund.description}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Fund ID</div>
          <div className="font-mono text-lg text-gray-900">{fund.fund_id}</div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Assets</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(fund.total_assets)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Current NAV</p>
              <p className="text-2xl font-bold text-gray-900">
                ${latestPerformance?.value.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">YTD Return</p>
              <div className="text-xl font-bold">
                {formatPercentage(ytdReturn)}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <User className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Fund Manager</p>
              <p className="text-lg font-bold text-gray-900">
                {fund.manager_name}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fund Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Fund Information</h3>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">Type:</dt>
              <dd className="text-sm text-gray-900 capitalize">{fund.fund_type}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">Inception Date:</dt>
              <dd className="text-sm text-gray-900">
                {new Date(fund.inception_date).toLocaleDateString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">Expense Ratio:</dt>
              <dd className="text-sm text-gray-900">{fund.expense_ratio.toFixed(2)}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">Benchmark:</dt>
              <dd className="text-sm text-gray-900">{fund.benchmark}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">Holdings:</dt>
              <dd className="text-sm text-gray-900">{fund.holdings.length} positions</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-2">
          <PerformanceChart 
            performance={fund.performance.slice(-90)} // Last 90 days
            title="90-Day Performance"
            height={250}
          />
        </div>
      </div>

      {/* Holdings */}
      <HoldingsTable holdings={fund.holdings} totalAssets={fund.total_assets} />

      {/* Peer Comparison */}
      <PeerComparison peers={peers} />
    </div>
  );
}