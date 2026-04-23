import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, ShoppingCart, CreditCard, ChevronLeft, ChevronRight, Users, Shield } from 'lucide-react';
import employeeService from '../../services/employeeService';
import type { Employee } from '../../services/employeeService';
import EmployeeModal from './EmployeeModal';
import './EmployeeList.css';

const PAGE_SIZE = 7;

const ROLE_OPTIONS = ['Tất cả', 'Admin', 'Staff', 'N/A'];

const getRoleBadgeClass = (role: string) => {
  switch (role) {
    case 'Admin': return 'badge-admin';
    case 'Staff': return 'badge-staff';
    default: return 'badge-na';
  }
};

const EmployeeList = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await employeeService.getAll();
      setEmployees(data);
    } catch (err: any) {
      console.error('Error fetching employees:', err);
      const msg = err?.response?.status === 403
        ? 'Bạn không có quyền xem danh sách nhân viên.'
        : 'Không thể tải danh sách nhân viên. Vui lòng thử lại.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter]);

  const handleAdd = () => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      try {
        await employeeService.delete(id);
        setEmployees(prev => prev.filter(emp => emp.id !== id));
      } catch (err: any) {
        console.error('Error deleting employee:', err);
        if (err?.response?.status !== 401) {
          alert('Không thể xóa nhân viên. Vui lòng thử lại.');
        }
      }
    }
  };

  const handleManagePermissions = (emp: Employee) => {
    navigate('/permissions', { state: { userId: emp.appUserId } });
  };

  // --- Computed stats ---
  const totalEmployees = employees.length;
  const totalOrders = employees.reduce((sum, e) => sum + e.soDonHang, 0);
  const totalPayments = employees.reduce((sum, e) => sum + e.soThanhToan, 0);
  const adminCount = employees.filter(e => e.role === 'Admin').length;

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return employees.filter(emp => {
      const matchSearch =
        emp.hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.maNhanVien.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchRole = roleFilter === 'Tất cả' || emp.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [employees, searchTerm, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="employee-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Nhân Viên</h1>
          <p className="page-subtitle">Quản lý tài khoản và thống kê hiệu suất nhân viên</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Thêm Nhân Viên</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-blue"><Users size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Nhân Viên</div>
            <div className="stat-value">{totalEmployees}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-purple"><Shield size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Quản Trị Viên</div>
            <div className="stat-value">{adminCount}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-green"><ShoppingCart size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Đơn Đã Xử Lý</div>
            <div className="stat-value">{totalOrders}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-amber"><CreditCard size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Thanh Toán</div>
            <div className="stat-value">{totalPayments}</div>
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
              placeholder="Tìm theo tên, mã NV, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
          {/* Role filter */}
          <div className="role-filter">
            {ROLE_OPTIONS.map(role => (
              <button
                key={role}
                className={`filter-btn ${roleFilter === role ? 'active' : ''}`}
                onClick={() => setRoleFilter(role)}
              >
                {role}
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
                  <th>Mã NV</th>
                  <th>Ảnh</th>
                  <th>Nhân Viên</th>
                  <th>Vai Trò</th>
                  <th>Số Điện Thoại</th>
                  <th className="text-center">Đơn Hàng</th>
                  <th className="text-center">Thanh Toán</th>
                  <th>Ngày Tạo</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((emp) => (
                  <tr key={emp.id} className="table-row">
                    <td>
                      <span className="badge badge-outline">{emp.maNhanVien}</span>
                    </td>
                    <td>
                      <div className="emp-list-avatar">
                        {emp.hinhAnh ? (
                          <img src={`http://localhost:5231${emp.hinhAnh}`} alt={emp.hoTen} className="avatar-img" />
                        ) : (
                          <div className="avatar-fallback">{emp.hoTen.charAt(0).toUpperCase()}</div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="emp-info">
                        <div>
                          <div className="emp-name">{emp.hoTen}</div>
                          <div className="emp-email">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getRoleBadgeClass(emp.role)}`}>{emp.role}</span>
                    </td>
                    <td>{emp.soDienThoai || '---'}</td>
                    <td className="text-center">
                      <div className="stat-pill stat-pill-green">
                        <ShoppingCart size={12} />
                        {emp.soDonHang}
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="stat-pill stat-pill-amber">
                        <CreditCard size={12} />
                        {emp.soThanhToan}
                      </div>
                    </td>
                    <td>{new Date(emp.ngayTao).toLocaleDateString('vi-VN')}</td>
                    <td className="text-right">
                      <div className="action-buttons">
                        <button
                          className="btn-icon btn-icon-shield"
                          title="Phân Quyền"
                          onClick={() => handleManagePermissions(emp)}
                        >
                          <Shield size={15} />
                        </button>
                        <button className="btn-icon" title="Sửa" onClick={() => handleEdit(emp)}>
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Xóa"
                          onClick={() => handleDelete(emp.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={8} className="empty-state">Không tìm thấy nhân viên phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <span className="pagination-info">
                Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} nhân viên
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

      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchEmployees}
        employee={selectedEmployee}
      />
    </div>
  );
};

export default EmployeeList;
