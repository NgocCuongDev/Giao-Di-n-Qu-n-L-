import { useState, useEffect, useMemo } from 'react';
import { Plus, Eye, Trash2, Search, ShoppingCart, CheckCircle, Clock, XCircle, ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import orderService from '../../services/orderService';
import type { Order } from '../../services/orderService';
import OrderModal from './OrderModal';
import OrderDetailModal from './OrderDetailModal';
import { printInvoice } from '../../utils/invoicePrinter';
import './OrderList.css';

const PAGE_SIZE = 7;

const STATUS_OPTIONS = ['Tất cả', 'Chờ thanh toán', 'Đã thanh toán', 'Đã hủy'];

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'cho_thanh_toan': return 'Chờ thanh toán';
    case 'da_thanh_toan': return 'Đã thanh toán';
    case 'da_huy': return 'Đã hủy';
    default: return status;
  }
};

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'cho_thanh_toan': return 'badge-warning';
    case 'da_thanh_toan': return 'badge-success';
    case 'da_huy': return 'badge-danger';
    default: return 'badge-outline';
  }
};

const OrderList = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [fullOrderData, setFullOrderData] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await orderService.getAll();
      // Sort by date created descending
      setOrders(data.sort((a, b) => new Date(b.ngayTao).getTime() - new Date(a.ngayTao).getTime()));
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError('Không thể tải danh sách đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleAdd = () => {
    setSelectedOrderId(null);
    setIsModalOpen(true);
  };

  const handleOpenDetail = async (id: number) => {
    try {
      const data = await orderService.getById(id);
      setFullOrderData(data);
      setIsDetailOpen(true);
    } catch (err) {
      console.error('Error loading order details', err);
      alert('Không thể tải chi tiết đơn hàng.');
    }
  };

  const handleEdit = (id: number) => {
    setSelectedOrderId(id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đơn hàng này? Thao tác này có thể không phục hồi được tồn kho tự động.')) {
      try {
        await orderService.delete(id);
        setOrders(prev => prev.filter(o => o.id !== id));
      } catch (err: any) {
        console.error('Error deleting order:', err);
        alert('Không thể xóa đơn hàng. Vui lòng thử lại.');
      }
    }
  };

  // --- Computed stats ---
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.trangThai === 'cho_thanh_toan').length;
  const totalRevenue = orders
    .filter(o => o.trangThai === 'da_thanh_toan')
    .reduce((sum, o) => sum + o.tongThanhToan, 0);

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return orders.filter(order => {
      const matchSearch =
        order.maDonHang.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.tenKhachHang && order.tenKhachHang.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const statusLabel = getStatusLabel(order.trangThai);
      const matchStatus = statusFilter === 'Tất cả' || statusLabel === statusFilter;
      
      return matchSearch && matchStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="order-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Đơn Hàng</h1>
          <p className="page-subtitle">Theo dõi, tạo mới và cập nhật trạng thái đơn hàng</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Tạo Đơn Hàng Mới</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-blue"><ShoppingCart size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Đơn Hàng</div>
            <div className="stat-value">{totalOrders}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-amber"><Clock size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Chờ Thanh Toán</div>
            <div className="stat-value">{pendingOrders}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-green"><CheckCircle size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Doanh Thu (Đã thu)</div>
            <div className="stat-value">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalRevenue)}</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-container glass-panel">
        {error && (
          <div className="alert alert-error">{error}</div>
        )}
        <div className="table-actions">
          {/* Search */}
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Tìm mã đơn, tên khách hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
          {/* Status filter */}
          <div className="role-filter">
            {STATUS_OPTIONS.map(status => (
              <button
                key={status}
                className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Đang tải dữ liệu...</span>
          </div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã Đơn</th>
                  <th>Khách Hàng</th>
                  <th>Nhân Viên</th>
                  <th className="text-right">Tổng Tiền</th>
                  <th>Trạng Thái</th>
                  <th>Ngày Tạo</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((order) => (
                  <tr key={order.id} className="table-row">
                    <td>
                      <span className="font-semibold text-primary">{order.maDonHang}</span>
                    </td>
                    <td>{order.tenKhachHang || 'Khách Vãng Lai'}</td>
                    <td>{order.tenNhanVien || '---'}</td>
                    <td className="text-right font-medium text-success">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.tongThanhToan)}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(order.trangThai)}`}>
                        {getStatusLabel(order.trangThai)}
                      </span>
                    </td>
                    <td>{new Date(order.ngayTao).toLocaleString('vi-VN')}</td>
                    <td className="text-right">
                      <div className="action-buttons">
                        <button className="btn-icon" title="Xem chi tiết" onClick={() => handleOpenDetail(order.id)}>
                          <Eye size={15} />
                        </button>
                        <button className="btn-icon" title="In hóa đơn" onClick={() => printInvoice(order.id)}>
                          <Printer size={15} />
                        </button>
                        <button className="btn-icon" title="Cập nhật trạng thái" onClick={() => handleEdit(order.id)}>
                          <Clock size={15} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Xóa"
                          onClick={() => handleDelete(order.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">Không tìm thấy đơn hàng phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <span className="pagination-info">
                Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} đơn hàng
              </span>
              <div className="pagination-controls">
                <button
                  className="btn-icon"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`page-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="btn-icon"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <OrderModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchOrders}
          orderId={selectedOrderId}
        />
      )}

      {isDetailOpen && (
        <OrderDetailModal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          order={fullOrderData}
        />
      )}
    </div>
  );
};

export default OrderList;
