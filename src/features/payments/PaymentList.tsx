import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, CreditCard, DollarSign, Wallet, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import paymentService from '../../services/paymentService';
import type { Payment } from '../../services/paymentService';
import PaymentModal from './PaymentModal';
import './PaymentList.css';

const PAGE_SIZE = 7;

const METHOD_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'cod', label: 'COD' },
  { value: 'bank', label: 'Chuyển khoản' },
  { value: 'momo', label: 'Ví MoMo' },
  { value: 'tien_mat', label: 'Tiền mặt' },
  { value: 'the', label: 'Thẻ tín dụng' },
];

const getMethodLabel = (method: string) => {
  const found = METHOD_OPTIONS.find(m => m.value === method);
  return found ? found.label : method;
};

const getMethodBadgeClass = (method: string) => {
  switch (method) {
    case 'cod':
    case 'tien_mat': return 'badge-cash';
    case 'bank':
    case 'chuyen_khoan': return 'badge-transfer';
    case 'momo': return 'badge-momo';
    case 'the': return 'badge-card';
    default: return 'badge-outline';
  }
};

const PaymentList = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await paymentService.getAll();
      setPayments(data.sort((a, b) => new Date(b.ngayTao).getTime() - new Date(a.ngayTao).getTime()));
    } catch (err: any) {
      console.error('Error fetching payments:', err);
      setError('Không thể tải danh sách thanh toán. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, methodFilter]);

  const handleAdd = () => {
    setSelectedPayment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('CẢNH BÁO: Bạn có chắc chắn muốn xóa/hủy giao dịch này? Nếu xóa, số tiền của đơn hàng có thể bị hụt.')) {
      try {
        await paymentService.delete(id);
        setPayments(prev => prev.filter(p => p.id !== id));
      } catch (err: any) {
        console.error('Error deleting payment:', err);
        alert('Không thể xóa thanh toán. Vui lòng thử lại.');
      }
    }
  };

  // --- Computed stats ---
  const totalRevenue = payments.reduce((sum, p) => sum + p.soTien, 0);
  const totalTransactions = payments.length;
  const transferCount = payments.filter(p => p.phuongThuc === 'chuyen_khoan').length;
  const cashCount = payments.filter(p => p.phuongThuc === 'tien_mat').length;

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return payments.filter(payment => {
      const matchSearch =
        (payment.maDonHang && payment.maDonHang.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (payment.maGiaoDichThamChieu && payment.maGiaoDichThamChieu.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchMethod = methodFilter === 'all' || payment.phuongThuc === methodFilter;
      return matchSearch && matchMethod;
    });
  }, [payments, searchTerm, methodFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="payment-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Thanh Toán</h1>
          <p className="page-subtitle">Theo dõi dòng tiền, sao kê và các phương thức giao dịch</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Lập Phiếu Thu</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-green"><DollarSign size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Doanh Thu Đã Thu</div>
            <div className="stat-value text-success text-2xl">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalRevenue)}
            </div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-blue"><CreditCard size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Phiếu Thu</div>
            <div className="stat-value">{totalTransactions} Hóa Đơn</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-purple"><Wallet size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tỷ Lệ Phương Thức</div>
            <div className="stat-value text-base font-medium text-secondary mt-1">
              {transferCount} Chuyển khoản — {cashCount} Tiền mặt
            </div>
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
              placeholder="Tìm Mã Đơn, Mã Giao Dịch..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
          {/* Method filter */}
          <div className="role-filter">
            {METHOD_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`filter-btn ${methodFilter === opt.value ? 'active' : ''}`}
                onClick={() => setMethodFilter(opt.value)}
              >
                {opt.label}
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
                  <th>Mã Đơn Hàng</th>
                  <th className="text-right">Số Tiền Thu</th>
                  <th>Phương Thức</th>
                  <th>Mã Tham Chiếu</th>
                  <th>Người Xử Lý</th>
                  <th>Thời Gian Thu</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((payment) => (
                  <tr key={payment.id} className="table-row">
                    <td>
                      <span className="font-semibold">{payment.maDonHang || `None (ID: ${payment.donHangId})`}</span>
                    </td>
                    <td className="text-right font-bold text-success text-lg">
                      +{new Intl.NumberFormat('vi-VN').format(payment.soTien)} ₫
                    </td>
                    <td>
                      <span className={`badge ${getMethodBadgeClass(payment.phuongThuc)}`}>
                        {getMethodLabel(payment.phuongThuc)}
                      </span>
                    </td>
                    <td>
                      <div className="text-sm border rounded px-2 py-1 inline-block bg-white/5 font-mono text-secondary">
                        {payment.maGiaoDichThamChieu || '---'}
                      </div>
                    </td>
                    <td>{payment.tenNhanVienThu || '---'}</td>
                    <td>
                      <div className="flex items-center gap-2 text-sm text-secondary">
                        <Calendar size={14} />
                        {new Date(payment.ngayThanhToan).toLocaleString('vi-VN')}
                      </div>
                    </td>
                    <td className="text-right">
                      <div className="action-buttons">
                        <button className="btn-icon" title="Cập nhật" onClick={() => handleEdit(payment)}>
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Xóa"
                          onClick={() => handleDelete(payment.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">Không tìm thấy giao dịch chuyển tiền phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <span className="pagination-info">
                Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} giao dịch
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
        <PaymentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchPayments}
          payment={selectedPayment}
        />
      )}
    </div>
  );
};

export default PaymentList;
