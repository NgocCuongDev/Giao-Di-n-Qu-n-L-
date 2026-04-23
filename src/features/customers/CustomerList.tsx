import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, DollarSign, ChevronLeft, ChevronRight, Users, UserCheck } from 'lucide-react';
import customerService from '../../services/customerService';
import type { Customer } from '../../services/customerService';
import CustomerModal from './CustomerModal';
import './CustomerList.css';

const PAGE_SIZE = 7;

const TYPE_OPTIONS = ['Tất cả', 'Bán lẻ', 'Bán sỉ/Đại lý'];

const getLoaiKhachLabel = (loaiKhach: string) => {
  if (loaiKhach === 'ban_si' || loaiKhach === 'bansi' || loaiKhach === 'Bán sỉ/Đại lý') return 'Bán sỉ/Đại lý';
  return 'Bán lẻ';
};

const getLoaiKhachBadgeClass = (loaiKhach: string) => {
  const label = getLoaiKhachLabel(loaiKhach);
  if (label === 'Bán sỉ/Đại lý') return 'badge-vip';
  return 'badge-retail';
};

const CustomerList = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await customerService.getAll();
      // Filter out soft-deleted if needed, but endpoint already does that conceptually if configured
      setCustomers(data);
    } catch (err: any) {
      console.error('Error fetching customers:', err);
      setError('Không thể tải danh sách khách hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, typeFilter]);

  const handleAdd = () => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) {
      try {
        await customerService.delete(id);
        setCustomers(prev => prev.filter(c => c.id !== id));
      } catch (err: any) {
        console.error('Error deleting customer:', err);
        alert('Không thể xóa khách hàng. Vui lòng thử lại.');
      }
    }
  };

  // --- Computed stats ---
  const totalCustomers = customers.length;
  const totalDebt = customers.reduce((sum, c) => sum + (c.congNo || 0), 0);
  const vipCount = customers.filter(c => getLoaiKhachLabel(c.loaiKhach) === 'Bán sỉ/Đại lý').length;

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return customers.filter(cust => {
      const matchSearch =
        cust.hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cust.maKhachHang.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (cust.soDienThoai && cust.soDienThoai.includes(searchTerm));

      const custLabel = getLoaiKhachLabel(cust.loaiKhach);
      const matchType = typeFilter === 'Tất cả' || custLabel === typeFilter;
      return matchSearch && matchType;
    });
  }, [customers, searchTerm, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="customer-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Khách Hàng</h1>
          <p className="page-subtitle">Quản lý đối tác, khách hàng và công nợ</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Thêm Khách Hàng</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-blue"><Users size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Khách Hàng</div>
            <div className="stat-value">{totalCustomers}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-purple"><UserCheck size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Đại Lý/Khách Sỉ</div>
            <div className="stat-value">{vipCount}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-amber"><DollarSign size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Công Nợ</div>
            <div className="stat-value">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalDebt)}</div>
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
              placeholder="Tìm theo tên, mã KH, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
          {/* Type filter */}
          <div className="role-filter">
            {TYPE_OPTIONS.map(type => (
              <button
                key={type}
                className={`filter-btn ${typeFilter === type ? 'active' : ''}`}
                onClick={() => setTypeFilter(type)}
              >
                {type}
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
                  <th>Mã KH</th>
                  <th>Ảnh</th>
                  <th>Khách Hàng</th>
                  <th>Loại Khách</th>
                  <th>Địa Chỉ</th>
                  <th className="text-right">Công Nợ</th>
                  <th>Ngày Tạo</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((cust) => (
                  <tr key={cust.id} className="table-row">
                    <td>
                      <span className="badge badge-outline">{cust.maKhachHang}</span>
                    </td>
                    <td>
                      <div className="cust-list-avatar">
                        {cust.hinhAnh ? (
                          <img src={`http://localhost:5231${cust.hinhAnh}`} alt={cust.hoTen} className="avatar-img" />
                        ) : (
                          <div className="avatar-fallback">{cust.hoTen.charAt(0).toUpperCase()}</div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="cust-info">
                        <div>
                          <div className="cust-name">{cust.hoTen}</div>
                          <div className="cust-contact">{cust.soDienThoai}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getLoaiKhachBadgeClass(cust.loaiKhach)}`}>
                        {getLoaiKhachLabel(cust.loaiKhach)}
                      </span>
                    </td>
                    <td>{cust.diaChi || '---'}</td>
                    <td className="text-right font-medium" style={{ color: cust.congNo > 0 ? 'var(--danger)' : 'inherit' }}>
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(cust.congNo)}
                    </td>
                    <td>{new Date(cust.ngayTao).toLocaleDateString('vi-VN')}</td>
                    <td className="text-right">
                      <div className="action-buttons">
                        <button className="btn-icon" title="Sửa" onClick={() => handleEdit(cust)}>
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Xóa"
                          onClick={() => handleDelete(cust.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">Không tìm thấy khách hàng phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <span className="pagination-info">
                Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} khách hàng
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

      <CustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchCustomers}
        customer={selectedCustomer}
      />
    </div>
  );
};

export default CustomerList;
