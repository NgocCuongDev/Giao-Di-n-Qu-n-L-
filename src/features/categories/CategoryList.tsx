import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, List as ListIcon, ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import categoryService from '../../services/categoryService';
import type { Category } from '../../services/categoryService';
import CategoryModal from './CategoryModal';
import './CategoryList.css';

const PAGE_SIZE = 7;

const CategoryList = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err: any) {
      console.error('Error fetching categories:', err);
      setError('Không thể tải danh sách danh mục. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAdd = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này? Các sản phẩm thuộc danh mục có thể bị ảnh hưởng.')) {
      try {
        await categoryService.delete(id);
        setCategories(prev => prev.filter(c => c.id !== id));
      } catch (err: any) {
        console.error('Error deleting category:', err);
        alert('Không thể xóa danh mục. Vui lòng thử lại.');
      }
    }
  };

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return categories.filter(c => {
      return c.tenDanhMuc.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.ghiChu && c.ghiChu.toLowerCase().includes(searchTerm.toLowerCase()));
    });
  }, [categories, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="category-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Danh Mục</h1>
          <p className="page-subtitle">Phân loại và sắp xếp các nhóm hàng hóa sản phẩm</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Thêm Danh Mục</span>
        </button>
      </div>

      {/* Overview Stat */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(1, minmax(280px, 400px))' }}>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-blue"><ListIcon size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Danh Mục Hệ Thống</div>
            <div className="stat-value">{categories.length} Nhóm</div>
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
              placeholder="Tìm kiếm theo Tên danh mục hoặc Ghi chú..."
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
                  <th>Tên Danh Mục</th>
                  <th>Ghi Chú</th>
                  <th>Ngày Thiết Lập</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((c) => (
                  <tr key={c.id} className="table-row">
                    <td>
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="badge badge-outline"><Hash size={12} className="inline mr-1" />{c.tenDanhMuc}</span>
                      </div>
                    </td>
                    <td>
                      <div className="text-secondary font-medium">
                        {c.ghiChu || '---'}
                      </div>
                    </td>
                    <td>{new Date(c.ngayTao).toLocaleString('vi-VN')}</td>
                    <td className="text-right">
                      <div className="action-buttons">
                        <button className="btn-icon" title="Cập nhật" onClick={() => handleEdit(c)}>
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          title="Xóa"
                          onClick={() => handleDelete(c.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty-state">Không tìm thấy danh mục phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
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
            )}
          </>
        )}
      </div>

      {isModalOpen && (
        <CategoryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchCategories}
          category={selectedCategory}
        />
      )}
    </div>
  );
};

export default CategoryList;
