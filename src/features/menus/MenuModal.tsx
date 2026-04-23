import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Link as LinkIcon, Anchor } from 'lucide-react';
import { menuService, type Menu, type CreateMenuDto } from '../../services/cmsService';

interface MenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  menu: Menu | null;
  allMenus: Menu[];
}

const MenuModal = ({ isOpen, onClose, onSave, menu, allMenus }: MenuModalProps) => {
  const [formData, setFormData] = useState<CreateMenuDto>({
    name: '',
    link: '',
    type: 'custom',
    parentId: null,
    position: 'main',
    sortOrder: 0,
    status: 1
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (menu) {
        setFormData({
          name: menu.name,
          link: menu.link || '',
          type: menu.type || 'custom',
          parentId: menu.parentId,
          position: menu.position || 'main',
          sortOrder: menu.sortOrder,
          status: menu.status
        });
      } else {
        setFormData({
          name: '', link: '', type: 'custom', parentId: null, position: 'main', sortOrder: 0, status: 1
        });
      }
      setError(null);
    }
  }, [menu, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (menu) {
        await menuService.update(menu.id, formData);
      } else {
        await menuService.create(formData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      console.error('Error saving menu:', err);
      const serverError = err.response?.data?.Message || err.message || 'Lỗi lưu menu.';
      setError(serverError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Potential parents (only top-level to keep it simple, or all except itself)
  return createPortal(
    <div className="nn-modal-overlay">
      <div className="nn-modal-content animate-fade-in" style={{ maxWidth: '600px' }}>
        <div className="nn-modal-header">
          <h2>
            <Anchor size={26} className="text-blue-500" />
            {menu ? 'Cấu Hình Menu' : 'Thêm Menu Item'}
          </h2>
          <button className="nn-btn-close" onClick={onClose} type="button"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="nn-modal-body">
            {error && <div className="alert-error mb-6">{error}</div>}

            <div className="nn-form-section">
              <div className="nn-form-group mb-6">
                <label className="nn-label">Tên Menu Item *</label>
                <input
                  type="text"
                  className="nn-input"
                  required
                  placeholder="Ví dụ: Trang Chủ, Tin Tức..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="nn-form-group mb-6">
                <label className="nn-label">Liên Kết (Link)</label>
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-4 text-slate-500" size={18} />
                  <input
                    type="text"
                    className="nn-input pl-12"
                    placeholder="Ví dụ: /, /tin-tuc, http://..."
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  />
                </div>
              </div>

              <div className="nn-form-row">
                <div className="nn-form-group">
                  <label className="nn-label">Vị Trí Hiển Thị</label>
                  <select
                    className="nn-input nn-select"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  >
                    <option value="main">Trang chủ (Main)</option>
                    <option value="footer">Chân trang (Footer)</option>
                    <option value="top">Thanh đỉnh (Top)</option>
                  </select>
                </div>
                <div className="nn-form-group">
                  <label className="nn-label">Thứ Tự</label>
                  <input
                    type="number"
                    className="nn-input"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="nn-form-group mb-6">
                <label className="nn-label">Menu Cha</label>
                <select
                  className="nn-input nn-select"
                  value={formData.parentId || ""}
                  onChange={(e) => setFormData({ ...formData, parentId: e.target.value === "" ? null : Number(e.target.value) })}
                >
                  <option value="">-- Không có (Menu cấp 1) --</option>
                  {allMenus.filter(m => m.id !== menu?.id).map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="nn-form-group">
                <label className="nn-label">Trạng Thái Hiển Thị</label>
                <div className="status-radio-group">
                  <label className="status-radio-item">
                    <input type="radio" checked={formData.status === 1} onChange={() => setFormData({ ...formData, status: 1 })} /> Hiện
                  </label>
                  <label className="status-radio-item">
                    <input type="radio" checked={formData.status === 0} onChange={() => setFormData({ ...formData, status: 0 })} /> Ẩn
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="nn-modal-footer">
            <button type="button" className="nn-btn nn-btn-cancel" onClick={onClose} disabled={isSubmitting}>
              Hủy bỏ
            </button>
            <button type="submit" className="nn-btn nn-btn-save" disabled={isSubmitting}>
              {isSubmitting ? 'Đang lưu...' : (menu ? 'Lưu Thay Đổi' : 'Thêm Menu')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
export default MenuModal;
