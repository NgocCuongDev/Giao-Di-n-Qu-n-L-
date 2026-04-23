import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, Warehouse as WarehouseIcon, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import warehouseService from '../../services/warehouseService';
import type { Warehouse } from '../../services/warehouseService';
import WarehouseModal from './WarehouseModal';
import './WarehouseList.css';

const PAGE_SIZE = 7;

const WarehouseList = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await warehouseService.getAll();
      setWarehouses(data);
    } catch (err: any) {
      console.error('Error fetching warehouses:', err);
      setError('Không thể tải danh sách kho. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAdd = () => {
    setSelectedWarehouse(null);
    setIsModalOpen(true);
  };

  const handleEdit = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa kho này? (Các bản ghi tồn kho liên quan cũng có thể bị ảnh hưởng)')) {
      try {
        await warehouseService.delete(id);
        setWarehouses(prev => prev.filter(w => w.id !== id));
      } catch (err: any) {
        console.error('Error deleting warehouse:', err);
        alert('Không thể xóa kho. Vui lòng thử lại.');
      }
    }
  };

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return warehouses.filter(w => {
      return w.tenKho.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (w.diaChi && w.diaChi.toLowerCase().includes(searchTerm.toLowerCase()));
    });
  }, [warehouses, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="warehouse-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Kho Hàng</h1>
          <p className="page-subtitle">Quản lý và cấu hình các địa điểm chi nhánh lưu trữ</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Thêm Kho Mới</span>
        </button>
      </div>

      {/* Overview Stat */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(1, minmax(280px, 400px))' }}>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-amber"><WarehouseIcon size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Kho Đang Hoạt Động</div>
            <div className="stat-value">{warehouses.length} Kho</div>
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
          <div className="search-box" style={{ maxWidth: '400px' }}>
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm theo Tên kho hoặc Địa chỉ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Đang tải dữ liệu...</span>
          </div>
        ) : (
          <>
            <table className="data-table mt-4">
              <thead>
                <tr>
                  <th>Tên Kho</th>
                  <th>Địa Chỉ Kho</th>
                  <th>Ngày Tạo</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((w) => (
                  <tr key={w.id} className="table-row">
                    <td>
                      <div className="flex items-center gap-2 font-semibold">
                        <WarehouseIcon size={16} className="text-secondary" />
                        {w.tenKho}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-secondary font-medium">
                        <MapPin size={16} />
                        {w.diaChi || 'Chưa cung cấp'}
                      </div>
                    </td>
                    <td>{new Date(w.ngayTao).toLocaleString('vi-VN')}</td>
                    <td className="text-right">
                      <div className="action-buttons">
                        <button className="btn-icon" title="Cập nhật" onClick={() => handleEdit(w)}>
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Xóa"
                          onClick={() => handleDelete(w.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty-state">Không tìm thấy thông tin kho.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <span className="pagination-info">
                  Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} kho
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
            )}
          </>
        )}
      </div>

      {isModalOpen && (
        <WarehouseModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchWarehouses}
          warehouse={selectedWarehouse}
        />
      )}
    </div>
  );
};

export default WarehouseList;
