import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Tag, Info, Package, DollarSign, Layers } from 'lucide-react';
import { productService, type SanPham } from '../../services/productService';
import './ProductModal.css';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  product?: SanPham | null;
}

const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onSave, product }) => {
  const [formData, setFormData] = useState<Partial<SanPham>>({
    maSanPham: '',
    tenSanPham: '',
    danhMucId: undefined,
    donViTinh: 'Cái',
    giaNhap: 0,
    giaBan: 0,
    giaGiam: undefined,
    hinhAnh: ''
  });
  
  const [categories, setCategories] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (product) {
        setFormData(product);
      } else {
        setFormData({
          maSanPham: '',
          tenSanPham: '',
          danhMucId: undefined,
          donViTinh: 'Cái',
          giaNhap: 0,
          giaBan: 0,
          giaGiam: undefined,
          hinhAnh: ''
        });
      }
      setError('');
    }
  }, [isOpen, product]);

  const fetchCategories = async () => {
    try {
      const data = await productService.getDanhMucs();
      setCategories(data);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'giaNhap' || name === 'giaBan' || name === 'giaGiam' || name === 'danhMucId' 
        ? (value === '' ? undefined : Number(value)) 
        : value
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setError('');
      const imageUrl = await productService.uploadImage(file);
      setFormData({ ...formData, hinhAnh: imageUrl });
    } catch (err: any) {
      setError('Lỗi upload ảnh: ' + (err.response?.data || err.message));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      if (product && product.id) {
        await productService.update(product.id, formData);
      } else {
        await productService.create(formData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.response?.data || 'Lỗi khi lưu sản phẩm');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const getFullImageUrl = (path: string) => {
    if (path.startsWith('http')) return path;
    return `http://localhost:5231${path}`;
  };

  return (
    <div className="nn-modal-overlay">
      <div className="nn-modal-content animate-fade-in">
        <div className="nn-modal-header">
          <h2>
            <Package size={28} className="text-blue-500" />
            {product ? 'Chỉnh Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
          </h2>
          <button className="nn-btn-close" onClick={onClose}><X size={22} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="nn-modal-body">
            {error && <div className="alert-error mb-8">{error}</div>}

            <div className="nn-form-grid-top">
              {/* Cột Trái: Thông tin chung */}
              <div className="nn-col-left">
                <div className="nn-form-section">
                  <div className="nn-section-header">
                    <Info size={18} />
                    <span>Thông Tin Nhận Diện</span>
                  </div>

                  <div className="nn-form-group mb-6">
                    <label className="nn-label">Tên Sản Phẩm *</label>
                    <input 
                      type="text" 
                      className="nn-input"
                      name="tenSanPham"
                      placeholder="VD: iPhone 16 Pro Max 512GB..."
                      value={formData.tenSanPham || ''}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="nn-form-row">
                    <div className="nn-form-group">
                      <label className="nn-label">Mã Sản Phẩm *</label>
                      <input 
                        type="text" 
                        className="nn-input" 
                        name="maSanPham"
                        placeholder="Mã hệ thống"
                        value={formData.maSanPham || ''}
                        onChange={handleInputChange}
                        required
                        disabled={!!product}
                      />
                    </div>
                    <div className="nn-form-group">
                      <label className="nn-label">Đơn vị tính</label>
                      <input 
                        type="text" 
                        className="nn-input"
                        name="donViTinh"
                        placeholder="Cái, Bộ, Hộp..."
                        value={formData.donViTinh || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="nn-form-group mt-2">
                    <label className="nn-label">Danh mục sản phẩm</label>
                    <select 
                      className="nn-input nn-select"
                      name="danhMucId"
                      value={formData.danhMucId || ''}
                      onChange={handleInputChange}
                    >
                      <option value="">-- Chọn danh mục sản phẩm --</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.tenDanhMuc}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Cột Phải: Hình ảnh */}
              <div className="nn-col-right">
                <div className="nn-form-section">
                  <div className="nn-section-header">
                    <ImageIcon size={18} />
                    <span>Hình Ảnh Sản Phẩm</span>
                  </div>

                  <div className="nn-image-box" onClick={() => fileInputRef.current?.click()}>
                    {formData.hinhAnh ? (
                      <img 
                        src={getFullImageUrl(formData.hinhAnh)} 
                        alt="Preview" 
                        className="nn-preview"
                      />
                    ) : (
                      <div className="text-center opacity-40">
                        <Upload size={56} className="mb-4 mx-auto text-blue-500" />
                        <p className="text-sm font-bold">TẢI ẢNH LÊN</p>
                        <p className="text-xs mt-2">Hỗ trợ JPG, PNG, WEBP</p>
                      </div>
                    )}
                    
                    {isUploading && (
                      <div className="uploading-overlay">
                        <div className="spinner"></div>
                      </div>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                  />
                </div>
              </div>
            </div>

            {/* Tài chính full width */}
            <div className="nn-form-section mt-4">
              <div className="nn-section-header">
                <DollarSign size={18} />
                <span>Thiết Lập Tài Chính & Giá</span>
              </div>
              
              <div className="nn-price-grid">
                <div className="nn-price-box">
                  <label className="nn-label">Giá Nhập <small>(vnđ)</small></label>
                  <input 
                    type="number" 
                    className="nn-input nn-price-input"
                    name="giaNhap"
                    placeholder="0"
                    value={formData.giaNhap || 0}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="nn-price-box">
                  <label className="nn-label">Giá Bán Niêm Yết <small>(vnđ)</small></label>
                  <input 
                    type="number" 
                    className="nn-input nn-price-input text-green-500"
                    name="giaBan"
                    placeholder="0"
                    value={formData.giaBan || 0}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="nn-price-box">
                  <label className="nn-label">Giá Khuyến Mãi <small>(vnđ)</small></label>
                  <input 
                    type="number" 
                    className="nn-input nn-price-input text-amber-500"
                    name="giaGiam"
                    placeholder="Để trống"
                    value={formData.giaGiam === undefined ? '' : formData.giaGiam}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 text-xs text-slate-500">
                <Info size={14} />
                <span>Hệ thống sẽ tự động ưu tiên 'Giá Khuyến Mãi' khi hiển thị trên ứng dụng bán hàng.</span>
              </div>
            </div>
          </div>

          <div className="nn-modal-footer">
            <button type="button" className="nn-btn nn-btn-cancel" onClick={onClose} disabled={isSaving}>
              Hủy bỏ
            </button>
            <button type="submit" className="nn-btn nn-btn-save" disabled={isSaving || isUploading}>
              {isSaving ? 'Đang lưu...' : (product ? 'Cập Nhật Thay Đổi' : 'Tạo Sản Phẩm Mới')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
