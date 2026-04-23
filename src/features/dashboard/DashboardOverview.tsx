import { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, Users, Package, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import dashboardService, { type DashboardStats } from '../../services/dashboardService';
import './DashboardOverview.css';

const StatCard = ({ title, value, icon, trend, isPositive, loading }: any) => (
  <div className="stat-card glass-panel animate-fade-in">
    <div className="stat-header">
      <div className="stat-icon">{icon}</div>
      {!loading && (
        <div className={`stat-trend ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend}%
        </div>
      )}
    </div>
    <div className="stat-info">
      {loading ? (
        <div className="skeleton h-8 w-32 mb-2"></div>
      ) : (
        <h3>{value}</h3>
      )}
      <p>{title}</p>
    </div>
  </div>
);

const DashboardOverview = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'da_thanh_toan': return 'Đã thanh toán';
      case 'cho_thanh_toan': return 'Chờ thanh toán';
      case 'da_huy': return 'Đã hủy';
      default: return status;
    }
  };

  const maxChartValue = stats ? Math.max(...stats.salesChartData.map(d => d.value)) : 100;

  return (
    <div className="dashboard-overview">
      <div className="dashboard-header mb-6">
        <h1 className="text-2xl font-bold">Tổng Quan Hệ Thống</h1>
        <p className="text-secondary">Dữ liệu thống kê thời gian thực từ database</p>
      </div>

      <div className="stats-grid">
        <StatCard 
          title="Tổng Doanh Thu (Đã nhận)" 
          value={formatCurrency(stats?.totalRevenue || 0)} 
          icon={<DollarSign size={24} color="var(--success)" />} 
          trend={stats?.revenueTrend || 0} 
          isPositive={true} 
          loading={loading}
        />
        <StatCard 
          title="Tổng Số Đơn Hàng" 
          value={stats?.totalOrders || 0} 
          icon={<ShoppingBag size={24} color="var(--accent-primary)" />} 
          trend="5.4" 
          isPositive={true} 
          loading={loading}
        />
        <StatCard 
          title="Tổng Số Khách Hàng" 
          value={stats?.totalCustomers || 0} 
          icon={<Users size={24} color="var(--warning)" />} 
          trend="12.2" 
          isPositive={true} 
          loading={loading}
        />
        <StatCard 
          title="Tổng Số Sản Phẩm" 
          value={stats?.totalProducts || 0} 
          icon={<Package size={24} color="#8b5cf6" />} 
          trend="2.1" 
          isPositive={true} 
          loading={loading}
        />
      </div>

      <div className="dashboard-content mt-8 grid-2-col">
        {/* Sales Chart */}
        <div className="glass-panel">
          <div className="flex-between mb-4">
            <h2 className="text-lg font-semibold">Xu Hướng Doanh Thu</h2>
            <span className="text-secondary text-sm">6 tháng gần đây</span>
          </div>
          
          {loading ? (
            <div className="flex-center h-64">
              <span className="spinner"></span>
            </div>
          ) : (
            <div className="chart-container">
              {stats?.salesChartData.map((item, index) => (
                <div key={index} className="chart-bar-wrapper">
                  <div className="chart-bar-outer">
                    <div 
                      className="chart-bar-inner" 
                      style={{ height: `${(item.value / maxChartValue) * 100}%` }}
                    >
                      <span className="chart-bar-value">{Math.round(item.value / 1000000)}M</span>
                    </div>
                  </div>
                  <span className="chart-bar-label">{item.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="glass-panel">
          <h2 className="text-lg font-semibold mb-4">Đơn Hàng Gần Đây</h2>
          
          {loading ? (
            <div className="flex-center h-64">
              <span className="spinner"></span>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="recent-orders-table">
                <thead>
                  <tr>
                    <th>Mã Đơn</th>
                    <th>Khách Hàng</th>
                    <th>Tổng Tiền</th>
                    <th>Trạng Thái</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-muted">Chưa có đơn hàng nào</td>
                    </tr>
                  ) : (
                    stats?.recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="font-medium text-accent">{order.maDonHang}</td>
                        <td>{order.customerName}</td>
                        <td>{formatCurrency(order.totalAmount)}</td>
                        <td>
                          <span className={`status-badge ${order.status}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
