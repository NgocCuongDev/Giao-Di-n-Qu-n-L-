import { useState, useEffect } from 'react';
import { X, Save, Edit3, PlusSquare } from 'lucide-react';
import inventoryService from '../../services/inventoryService';
import type { StockLevel, Warehouse, CreateStockDto, UpdateStockDto } from '../../services/inventoryService';
import { productService } from '../../services/productService';
import type { SanPham } from '../../services/productService';
import './InventoryModal.css';

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  stock: StockLevel | null; // null means "Add Mode"
  warehouses: Warehouse[];
}

const InventoryModal = ({ isOpen, onClose, onSuccess, stock, warehouses }: InventoryModalProps) => {
  const [products, setProducts] = useState<SanPham[]>([]);
  const [formData, setFormData] = useState<CreateStockDto>({
    sanPhamId: 0,
    khoId: warehouses.length > 0 ? warehouses[0].id : 0,
    soLuong: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const loadProducts = async () => {
      try {
        const prodList = await productService.getAll();
        setProducts(prodList);
        
        if (!stock && prodList.length > 0 && formData.sanPhamId === 0) {
           setFormData(prev => ({...prev, sanPhamId: prodList[0].id}));
        }
      } catch (err) {
        console.error('Failed to load products', err);
      }
    };

    loadProducts();

    if (stock) {
      setFormData({
        sanPhamId: stock.sanPhamId,
        khoId: stock.khoId,
        soLuong: stock.soLuong
      });
    } else {
      setFormData(prev => ({
        ...prev,
        soLuong: 0,
        khoId: warehouses.length > 0 ? warehouses[0].id : 0
      }));
    }
    setError(null);
  }, [stock, isOpen, warehouses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (stock) {
        const updateData: UpdateStockDto = {
          soLuong: formData.soLuong
        };
        await inventoryService.updateStock(stock.id, updateData);
      } else {
        await inventoryService.createStock(formData);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving stock:', err);
      setError(err.response?.data || 'Có lỗi xảy ra khi lưu trữ thông tin.');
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
              {stock ? <Edit3 size={20} /> : <PlusSquare size={20} />}
            </div>
            <div>
              <h3>{stock ? 'Cập Nhật / Kiểm Kê Kho' : 'Nhập Kho Sản Phẩm'}</h3>
              <p>{stock ? 'Điều chỉnh số lượng thực tế trong kho' : 'Bổ sung sản phẩm vào chi nhánh kho vận'}</p>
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
              <label className="form-label">Sản Phẩm</label>
              <select 
                className="form-control"
                value={formData.sanPhamId}
                onChange={(e) => setFormData({...formData, sanPhamId: Number(e.target.value)})}
                disabled={!!stock}
                required
              >
                <option value={0}>-- Chọn Sản Phẩm --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.tenSanPham} (Mã: {p.maSanPham})</option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Kho Lưu Trữ</label>
              <select 
                className="form-control"
                value={formData.khoId}
                onChange={(e) => setFormData({...formData, khoId: Number(e.target.value)})}
                disabled={!!stock}
                required
              >
                <option value={0}>-- Chọn Kho --</option>
                {warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.tenKho}</option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Số Lượng Thực Tế</label>
              <input 
                type="number" 
                className="form-control text-lg font-bold" 
                required 
                min="0"
                placeholder="Nhập số lượng..."
                value={formData.soLuong}
                onChange={(e) => setFormData({...formData, soLuong: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || formData.sanPhamId === 0 || formData.khoId === 0}>
              {loading ? 'Đang lưu...' : (stock ? 'Cập Nhật Kho' : 'Tiến Hành Nhập Kho')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventoryModal;
