import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, User, Calendar, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Landmark } from 'lucide-react';
import debtService from '../../services/debtService';
import type { Debt } from '../../services/debtService';
import DebtModal from './DebtModal';
import './DebtList.css';

const PAGE_SIZE = 7;

const DebtList = () => {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await debtService.getAll();
      // Sort by latest date
      setDebts(data.sort((a, b) => new Date(b.ngayPhatSinh).getTime() - new Date(a.ngayPhatSinh).getTime()));
    } catch (err: any) {
      console.error('Error fetching debts:', err);
      setError('Không thể tải dữ liệu công nợ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAdd = () => {
    setSelectedDebt(null);
    setIsModalOpen(true);
  };

  const handleEdit = (debt: Debt) => {
    setSelectedDebt(debt);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('CẢNH BÁO: Bạn có chắc chắn muốn xóa bản ghi công nợ này? Thao tác này có thể ảnh hưởng đến độ chính xác của sổ cái.')) {
      try {
        await debtService.delete(id);
        setDebts(prev => prev.filter(d => d.id !== id));
      } catch (err: any) {
        console.error('Error deleting debt record:', err);
        alert('Không thể xóa. Vui lòng thử lại.');
      }
    }
  };

  // --- Computed stats ---
  // Note: This logic assumes each record shows the state at that time. 
  // For total current debt, we usually sum up the current CongNo of all customers, 
  // but here we can show total "Debt generated" vs "Debt paid" from current visible records.
  const totalDebtGen = debts.reduce((sum, d) => sum + d.soTienNo, 0);
  const totalDebtPaid = debts.reduce((sum, d) => sum + d.soTienTra, 0);
  const totalOutstanding = totalDebtGen - totalDebtPaid;

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return debts.filter(record => {
      const matchSearch =
        (record.tenKhachHang?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (record.maDonHang?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (record.ghiChu?.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchSearch;
    });
  }, [debts, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="debt-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Sổ Cái Công Nợ</h1>
          <p className="page-subtitle">Quản lý biến động dư nợ và thanh toán của khách hàng</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Ghi Chép Công Nợ</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-amber"><TrendingUp size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Nợ Phát Sinh</div>
            <div className="stat-value text-warning">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalDebtGen)}
            </div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-green"><TrendingDown size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Nợ Đã Thu</div>
            <div className="stat-value text-success">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalDebtPaid)}
            </div>
          </div>
        </div>
        <div className="stat-card glass-panel highlight-card">
          <div className="stat-icon stat-icon-blue"><Landmark size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Dư Nợ Còn Lại (Hệ Thống)</div>
            <div className="stat-value text-primary">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalOutstanding)}
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-container glass-panel">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="table-actions">
          <div className="search-box" style={{ maxWidth: '450px' }}>
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Tìm theo Khách hàng, Mã đơn hoặc Ghi chú..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Đang tải dữ liệu sổ cái...</span>
          </div>
        ) : (
          <>
            <table className="data-table mt-4">
              <thead>
                <tr>
                  <th>Ngày Phát Sinh</th>
                  <th>Khách Hàng</th>
                  <th>Nghiệp Vụ / Mã Đơn</th>
                  <th className="text-right">Biến Động</th>
                  <th className="text-right">Số Dư Cuối</th>
                  <th>Ghi Chú</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((record) => {
                  const isDebt = record.soTienNo > 0;
                  return (
                    <tr key={record.id} className="table-row">
                      <td>
                        <div className="flex items-center gap-2 text-sm text-secondary">
                          <Calendar size={14} />
                          {new Date(record.ngayPhatSinh).toLocaleDateString('vi-VN')}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2 font-semibold">
                          <User size={16} className="text-secondary" />
                          {record.tenKhachHang || '---'}
                        </div>
                      </td>
                      <td>
                        {record.maDonHang ? (
                          <span className="badge badge-outline">Đơn: {record.maDonHang}</span>
                        ) : (
                          <span className="text-secondary italic text-sm">Điều chỉnh sổ cái</span>
                        )}
                      </td>
                      <td className="text-right">
                        {isDebt ? (
                          <span className="text-danger font-bold">
                            +{new Intl.NumberFormat('vi-VN').format(record.soTienNo)}
                          </span>
                        ) : (
                          <span className="text-success font-bold">
                            -{new Intl.NumberFormat('vi-VN').format(record.soTienTra)}
                          </span>
                        )}
                      </td>
                      <td className="text-right font-semibold">
                        {new Intl.NumberFormat('vi-VN').format(record.soDuCuoi)} ₫
                      </td>
                      <td className="max-w-xs truncate text-sm text-secondary" title={record.ghiChu}>
                        {record.ghiChu || '---'}
                      </td>
                      <td className="text-right">
                        <div className="action-buttons">
                          <button className="btn-icon" title="Sửa ghi chú" onClick={() => handleEdit(record)}>
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="btn-icon btn-icon-danger"
                            title="Xóa"
                            onClick={() => handleDelete(record.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">Không có giao dịch công nợ nào được ghi nhận.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <span className="pagination-info">
                Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} bản ghi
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
        <DebtModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchData}
          debt={selectedDebt}
        />
      )}
    </div>
  );
};

export default DebtList;
