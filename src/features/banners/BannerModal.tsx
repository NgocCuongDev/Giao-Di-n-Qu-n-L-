import { useState, useEffect, useRef } from 'react';
import { X, Upload, Save, AlertCircle, Type, Link as LinkIcon, Layers, Hash, Camera, Sparkles } from 'lucide-react';
import apiClient from '../../services/apiClient';
import bannerService, { type Banner, type CreateBannerDto } from '../../services/bannerService';
import './BannerModal.css';

interface BannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  banner: Banner | null;
}

const BannerModal = ({ isOpen, onClose, onSave, banner }: BannerModalProps) => {
  const [formData, setFormData] = useState<CreateBannerDto>({
    name: '',
    description: '',
    image: '',
    link: '',
    position: 'slideshow',
    status: 1,
    sortOrder: 0
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (banner) {
        setFormData({
          name: banner.name,
          description: banner.description || '',
          image: banner.image,
          link: banner.link || '',
          position: banner.position,
          status: banner.status,
          sortOrder: banner.sortOrder
        });
        setPreviewImage(banner.image ? `http://localhost:5231${banner.image}` : null);
      } else {
        setFormData({
          name: '',
          description: '',
          image: '',
          link: '',
          position: 'slideshow',
          status: 1,
          sortOrder: 0
        });
        setPreviewImage(null);
      }
      setSelectedFile(null);
      setError(null);
    }
  }, [banner, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Fast preview using local URL
    const localUrl = URL.createObjectURL(file);
    setPreviewImage(localUrl);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    let currentHinhAnh = formData.image;

    try {
      // 1. Upload file first if a new one is selected
      if (selectedFile) {
        try {
          const uploadData = new FormData();
          uploadData.append('file', selectedFile);
          uploadData.append('folder', 'banners');

          const uploadRes = await apiClient.post('/Upload/Image', uploadData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          // Pattern: match employee's check for both 'url' and 'Url'
          currentHinhAnh = uploadRes.data.url || uploadRes.data.Url;
        } catch (uploadErr: any) {
          console.error('File upload failed:', uploadErr.response?.data || uploadErr.message);
          throw new Error('Không thể tải ảnh lên. Vui lòng thử lại.');
        }
      }

      if (!currentHinhAnh) {
        throw new Error('Vui lòng chọn ảnh cho banner.');
      }

      // 2. Save Banner Metadata
      const bannerData = { ...formData, image: currentHinhAnh };
      
      if (banner) {
        await bannerService.update(banner.id, bannerData);
      } else {
        await bannerService.create(bannerData);
      }

      onSave();
      onClose();
    } catch (err: any) {
      console.error('Error saving banner:', err);
      // Follow employee's pattern for robust error message extraction
      const serverError = err.response?.data?.Message || err.response?.data?.message || err.response?.data;
      const finalMessage = (typeof serverError === 'string' ? serverError : null) || err.message || 'Có lỗi xảy ra khi lưu thông tin.';
      setError(finalMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="nn-modal-overlay">
      <div className="nn-redesign-modal glass-panel animate-scale-up">
        {/* Header Tinh Tế */}
        <div className="nn-modal-header-refined">
          <div className="header-title-group">
            <div className="icon-badge">
              <Sparkles size={20} className="text-accent" />
            </div>
            <div>
              <h2>{banner ? 'Cập Nhật Banner' : 'Thiết Kế Banner'}</h2>
              <p className="text-secondary text-xs uppercase tracking-widest">Premium Content Management</p>
            </div>
          </div>
          <button className="nn-close-icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="nn-modal-body-refined">
          {error && (
            <div className="error-toast mb-4">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Media Showcase */}
          <div className="nn-media-section">
            <div 
              className={`nn-banner-dropzone ${!previewImage ? 'is-empty' : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {previewImage ? (
                <>
                  <img src={previewImage} alt="Preview" className="nn-image-main" />
                  <div className="nn-image-control-overlay">
                    <div className="control-btn">
                      <Camera size={18} />
                      <span>Thay đổi hình ảnh</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="nn-empty-state">
                  <div className="pulse-icon">
                    <Upload size={32} />
                  </div>
                  <div className="text-center">
                    <p className="font-bold">Nhấp để tải ảnh lên</p>
                    <p className="text-xs text-secondary mt-1">Định dạng khuyên dùng: 1920 x 800 (Tối đa 5MB)</p>
                  </div>
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>

          {/* Section 2: Details Grid */}
          <div className="nn-content-grid">
            <div className="nn-field-group full-width">
              <label><Type size={14} /> Tên Banner</label>
              <input
                type="text"
                name="name"
                className="nn-refined-input"
                placeholder="Ví dụ: Siêu Sale Mùa Hè 2024..."
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="nn-field-group full-width">
              <label>Mô tả chi tiết</label>
              <textarea
                name="description"
                className="nn-refined-input min-h-[70px]"
                placeholder="Lời giới thiệu thu hút khách hàng..."
                value={formData.description}
                onChange={handleInputChange}
              />
            </div>

            <div className="nn-field-group">
              <label><LinkIcon size={14} /> Đường dẫn hành động (Link)</label>
              <input
                type="text"
                name="link"
                className="nn-refined-input"
                placeholder="https://..."
                value={formData.link}
                onChange={handleInputChange}
              />
            </div>

            <div className="nn-field-group">
              <label><Layers size={14} /> Vị trí hiển thị</label>
              <select
                name="position"
                className="nn-refined-select"
                value={formData.position}
                onChange={handleInputChange}
              >
                <option value="slideshow">Slideshow Trang Chủ</option>
                <option value="sidebar">Thanh bên (Sidebar)</option>
                <option value="promo">Khu vực khuyến mãi</option>
              </select>
            </div>

            <div className="nn-field-group">
              <label><Hash size={14} /> Thứ tự ưu tiên</label>
              <input
                type="number"
                name="sortOrder"
                className="nn-refined-input"
                value={formData.sortOrder}
                onChange={handleInputChange}
              />
            </div>

            <div className="nn-field-group">
              <label>Trạng thái</label>
              <div className="nn-status-switch-group">
                <button 
                  type="button"
                  className={`status-chip ${formData.status === 1 ? 'active' : ''}`}
                  onClick={() => setFormData(p => ({...p, status: 1}))}
                >
                  <Sparkles size={14} /> Hiển thị
                </button>
                <button 
                  type="button"
                  className={`status-chip ${formData.status === 0 ? 'inactive' : ''}`}
                  onClick={() => setFormData(p => ({...p, status: 0}))}
                >
                  Tạm ẩn
                </button>
              </div>
            </div>
          </div>

          <div className="nn-modal-actions-refined">
            <button 
              type="button" 
              className="nn-btn-cancel" 
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy
            </button>
            <button 
              type="submit" 
              className="nn-btn-submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <div className="loader-small"></div> Đang lưu...
                </span>
              ) : (
                <>
                  <Save size={18} />
                  <span>Xác nhận lưu</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BannerModal;
