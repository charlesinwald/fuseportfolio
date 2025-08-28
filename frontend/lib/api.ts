import axios from 'axios';
import { DashboardData, FundSummary, Fund, PeerComparison, Holding, PerformanceMetric } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 10000,
});

export const dashboardApi = {
  getDashboard: async (): Promise<DashboardData> => {
    const response = await api.get('/dashboard');
    return response.data;
  },
  
  getFunds: async (): Promise<FundSummary[]> => {
    const response = await api.get('/funds');
    return response.data;
  },
  
  getFund: async (fundId: string): Promise<Fund> => {
    const response = await api.get(`/funds/${fundId}`);
    return response.data;
  },
  
  getFundPerformance: async (fundId: string, days?: number): Promise<PerformanceMetric[]> => {
    const response = await api.get(`/funds/${fundId}/performance`, {
      params: days ? { days } : {}
    });
    return response.data;
  },
  
  getFundHoldings: async (fundId: string): Promise<Holding[]> => {
    const response = await api.get(`/funds/${fundId}/holdings`);
    return response.data;
  },
  
  getFundPeers: async (fundId: string): Promise<PeerComparison[]> => {
    const response = await api.get(`/funds/${fundId}/peers`);
    return response.data;
  },
};