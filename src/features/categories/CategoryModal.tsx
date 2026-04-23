import { useState, useEffect } from 'react';
import { X, Edit3, PlusSquare } from 'lucide-react';
import categoryService from '../../services/categoryService';
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '../../services/categoryService';
import './CategoryModal.css';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  category: Category | null; // null means "Add Mode"
}

const CategoryModal = ({ isOpen, onClose, onSuccess, category }: CategoryModalProps) => {
  const [formData, setFormData] = useState<CreateCategoryDto>({
    tenDanhMuc: '',
    ghiChu: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (category) {
      setFormData({
        tenDanhMuc: category.tenDanhMuc,
        ghiChu: category.ghiChu || ''
      });
    } else {
      setFormData({
        tenDanhMuc: '',
        ghiChu: ''
      });
    }
    setError(null);
  }, [category, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (category) {
        const updateData: UpdateCategoryDto = {
          tenDanhMuc: formData.tenDanhMuc,
          ghiChu: formData.ghiChu
        };
        await categoryService.update(category.id, updateData);
      } else {
        await categoryService.create(formData);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving category:', err);
      setError(err.response?.data || 'Có lỗi xảy ra khi lưu trữ thông tin danh mục.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass animate-fade-in">
        <div className="modal-header">
          <div className="modal-title-area">
            <div className="icon-badge">
              {category ? <Edit3 size={20} /> : <PlusSquare size={20} />}
            </div>
            <div>
              <h3>{category ? 'Cập Nhật Danh Mục' : 'Tạo Danh Mục Mới'}</h3>
              <p>{category ? 'Chỉnh sửa tên và thông tin danh mục' : 'Thêm một nhóm hàng hóa mới vào hệ thống'}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert alert-danger">{typeof error === 'string' ? error : JSON.stringify(error)}</div>}
          
          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Tên Danh Mục *</label>
              <input 
                type="text" 
                className="form-control" 
                required 
                placeholder="VD: Điện thoại, Laptop, Mỹ phẩm..."
                value={formData.tenDanhMuc}
                onChange={(e) => setFormData({...formData, tenDanhMuc: e.target.value})}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Ghi Chú (Nếu có)</label>
              <textarea 
                className="form-control" 
                rows={4}
                placeholder="Mô tả thêm về danh mục này..."
                value={formData.ghiChu}
                onChange={(e) => setFormData({...formData, ghiChu: e.target.value})}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || formData.tenDanhMuc.trim() === ''}>
              {loading ? 'Đang lưu...' : (category ? 'Lưu Thay Đổi' : 'Tạo Danh Mục')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;
