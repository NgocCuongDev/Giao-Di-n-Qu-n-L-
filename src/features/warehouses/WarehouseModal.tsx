import { useState, useEffect } from 'react';
import { X, Save, Edit3, PlusSquare } from 'lucide-react';
import warehouseService from '../../services/warehouseService';
import type { Warehouse, CreateWarehouseDto, UpdateWarehouseDto } from '../../services/warehouseService';
import './WarehouseModal.css';

interface WarehouseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  warehouse: Warehouse | null; // null means "Add Mode"
}

const WarehouseModal = ({ isOpen, onClose, onSuccess, warehouse }: WarehouseModalProps) => {
  const [formData, setFormData] = useState<CreateWarehouseDto>({
    tenKho: '',
    diaChi: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (warehouse) {
      setFormData({
        tenKho: warehouse.tenKho,
        diaChi: warehouse.diaChi || ''
      });
    } else {
      setFormData({
        tenKho: '',
        diaChi: ''
      });
    }
    setError(null);
  }, [warehouse, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (warehouse) {
        const updateData: UpdateWarehouseDto = {
          tenKho: formData.tenKho,
          diaChi: formData.diaChi
        };
        await warehouseService.update(warehouse.id, updateData);
      } else {
        await warehouseService.create(formData);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving warehouse:', err);
      setError(err.response?.data || 'Có lỗi xảy ra khi lưu trữ thông tin kho hàng.');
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
              {warehouse ? <Edit3 size={20} /> : <PlusSquare size={20} />}
            </div>
            <div>
              <h3>{warehouse ? 'Cập Nhật Thông Tin Kho' : 'Thêm Địa Điểm Kho Mới'}</h3>
              <p>{warehouse ? 'Chỉnh sửa tên hoặc địa chỉ branch' : 'Cấu hình chi nhánh cho hệ thống'}</p>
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
              <label className="form-label">Tên Kho (Chi nhánh)</label>
              <input 
                type="text" 
                className="form-control" 
                required 
                placeholder="VD: Kho Tổng Miền Bắc"
                value={formData.tenKho}
                onChange={(e) => setFormData({...formData, tenKho: e.target.value})}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Địa Chỉ Kho</label>
              <textarea 
                className="form-control" 
                rows={3}
                placeholder="Số điện thoại, địa chỉ cụ thể..."
                value={formData.diaChi}
                onChange={(e) => setFormData({...formData, diaChi: e.target.value})}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || formData.tenKho.trim() === ''}>
              {loading ? 'Đang lưu...' : (warehouse ? 'Lưu Thay Đổi' : 'Tạo Kho Mới')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WarehouseModal;
