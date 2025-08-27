'use client'

import { PeerComparison as PeerComparisonType } from '@/types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface PeerComparisonProps {
  peers: PeerComparisonType[];
}

export default function PeerComparison({ peers }: PeerComparisonProps) {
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
        {isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
        {Math.abs(value).toFixed(2)}%
      </span>
    );
  };

  const ourFund = peers.find(p => p.fund_name.includes('Our Fund'));
  const competitorFunds = peers.filter(p => !p.fund_name.includes('Our Fund'));

  return (
    <div className="card">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Peer Comparison</h3>
        <p className="text-sm text-gray-600">Compare performance against similar funds</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fund Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                YTD Return
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                1Y Return
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Expense Ratio
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assets
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sharpe Ratio
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {ourFund && (
              <tr className="bg-blue-50 border-l-4 border-blue-500">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-blue-900">
                    {ourFund.fund_name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {formatPercentage(ourFund.ytd_return)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {formatPercentage(ourFund.one_year_return)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                  {ourFund.expense_ratio.toFixed(2)}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                  {formatCurrency(ourFund.total_assets)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                  {ourFund.sharpe_ratio?.toFixed(2) || 'N/A'}
                </td>
              </tr>
            )}
            {competitorFunds.map((peer, index) => {
              const outperformsOurFund = ourFund && peer.ytd_return > ourFund.ytd_return;
              return (
                <tr key={peer.fund_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {peer.fund_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-2">
                      {formatPercentage(peer.ytd_return)}
                      {outperformsOurFund && (
                        <span className="text-xs text-yellow-600 font-medium">
                          Better
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {formatPercentage(peer.one_year_return)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {peer.expense_ratio.toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(peer.total_assets)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {peer.sharpe_ratio?.toFixed(2) || 'N/A'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {ourFund && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Performance Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Rank (YTD):</span>
              <span className="ml-2 font-medium">
                {peers.filter(p => p.ytd_return > ourFund.ytd_return).length + 1} of {peers.length}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Avg YTD:</span>
              <span className="ml-2 font-medium">
                {(peers.reduce((sum, p) => sum + p.ytd_return, 0) / peers.length).toFixed(2)}%
              </span>
            </div>
            <div>
              <span className="text-gray-500">Avg 1Y:</span>
              <span className="ml-2 font-medium">
                {(peers.reduce((sum, p) => sum + p.one_year_return, 0) / peers.length).toFixed(2)}%
              </span>
            </div>
            <div>
              <span className="text-gray-500">Avg Fee:</span>
              <span className="ml-2 font-medium">
                {(peers.reduce((sum, p) => sum + p.expense_ratio, 0) / peers.length).toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}