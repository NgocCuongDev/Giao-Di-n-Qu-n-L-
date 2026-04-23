import apiClient from './apiClient';

export interface RecentOrder {
  id: number;
  maDonHang: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueTrend: number;
  recentOrders: RecentOrder[];
  salesChartData: ChartData[];
}

const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get<DashboardStats>('/Dashboard/stats');
    return response.data;
  }
};

export default dashboardService;
