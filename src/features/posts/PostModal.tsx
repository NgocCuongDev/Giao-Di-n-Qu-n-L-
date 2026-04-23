import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Type, Camera, Star, Layout, Image as ImageIcon, FileText, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { postService, topicService, commonService, type Post, type Topic, type CreatePostDto } from '../../services/cmsService';
import '../banners/BannerModal.css';

interface PostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  post: Post | null;
}

const PostModal = ({ isOpen, onClose, onSave, post }: PostModalProps) => {
  const [formData, setFormData] = useState<CreatePostDto>({
    title: '',
    slug: '',
    description: '',
    content: '',
    topicId: 0,
    status: 1,
    isFeatured: false,
    image: ''
  });

  const [topics, setTopics] = useState<Topic[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const data = await topicService.getAll();
        setTopics(data);
      } catch (err) {
        console.error('Failed to load topics', err);
      }
    };
    if (isOpen) {
      fetchTopics();
      if (post) {
        setFormData({
          title: post.title,
          slug: post.slug,
          description: post.description || '',
          content: post.content,
          topicId: post.topicId,
          status: post.status,
          isFeatured: post.isFeatured,
          image: post.image || ''
        });
        setPreviewImage(post.image ? `http://localhost:5231${post.image}` : null);
      } else {
        setFormData({
          title: '', slug: '', description: '', content: '',
          topicId: 0, status: 1, isFeatured: false, image: ''
        });
        setPreviewImage(null);
      }
      setError(null);
    }
  }, [post, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setError(null);
      
      const imageUrl = await commonService.uploadImage(file, 'posts');
      
      setFormData(prev => ({ ...prev, image: imageUrl }));
      setPreviewImage(`http://localhost:5231${imageUrl}`);
    } catch (err: any) {
      console.error('Upload failed:', err.response?.data || err.message);
      const serverMsg = err.response?.data?.Message || err.response?.data?.message || err.response?.data;
      setError(typeof serverMsg === 'string' ? serverMsg : 'Không thể tải ảnh bài viết lên máy chủ. Hãy thử lại hoặc kiểm tra kết nối.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.topicId === 0) {
      setError('Vui lòng chọn chủ đề cho bài viết.');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      const finalData = { ...formData };
      if (post) {
        await postService.update(post.id, finalData);
      } else {
        await postService.create(finalData);
      }

      onSave();
      onClose();
    } catch (err: any) {
      console.error('Error saving post:', err);
      const msg = err.response?.data?.Message || err.message || 'Lỗi lưu bài viết.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="nn-modal-overlay">
      <div className="nn-redesign-modal glass-panel animate-scale-up" style={{ maxWidth: '1050px' }}>
        <div className="nn-modal-header-refined">
          <div className="header-title-group">
            <div className="icon-badge">
              <FileText size={20} className="text-blue-500" />
            </div>
            <div>
              <h2>{post ? 'Cấu Hình Bài Viết' : 'Sáng Tạo Nội Dung'}</h2>
              <p className="text-secondary text-xs uppercase tracking-widest">Premium Content Management</p>
            </div>
          </div>
          <button className="nn-close-icon-btn" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="nn-modal-body-refined">
          {error && (
            <div className="error-toast mb-6">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="nn-form-grid-top">
            <div className="nn-col-left">
              <div className="nn-form-section no-bg p-0">
                <div className="nn-section-header">
                  <Type size={16} className="text-blue-500" />
                  <span>THÔNG TIN CƠ BẢN</span>
                </div>

                <div className="nn-field-group full-width mb-6">
                  <label className="nn-label">Tiêu Đề Bài Viết *</label>
                  <input 
                    name="title"
                    type="text" 
                    className="nn-refined-input"
                    required
                    placeholder="Nhập tiêu đề thu hút người đọc..."
                    value={formData.title}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="nn-content-grid">
                  <div className="nn-field-group">
                    <label className="nn-label">Đường Dẫn (Slug)</label>
                    <input 
                      name="slug"
                      type="text" 
                      className="nn-refined-input"
                      placeholder="tu-dong-tao-tu-tieu-de"
                      value={formData.slug}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="nn-field-group">
                    <label className="nn-label">Chủ Đề (Topic)</label>
                    <select 
                      name="topicId"
                      className="nn-refined-select"
                      value={formData.topicId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value={0}>-- Chọn Chủ Đề --</option>
                      {topics.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="nn-field-group full-width mt-4">
                  <label className="nn-label">Tóm Tắt Mô Tả</label>
                  <textarea 
                    name="description"
                    className="nn-refined-input min-h-[80px]"
                    placeholder="Tóm tắt ngắn gọn nội dung bài viết..."
                    value={formData.description || ''}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="mt-8 flex items-center justify-between p-2 bg-white/5 rounded-2xl border border-white/10 w-full transition-all">
                   <div 
                     className={`nn-featured-toggle ${formData.isFeatured ? 'is-active' : ''}`}
                     onClick={() => setFormData({...formData, isFeatured: !formData.isFeatured})}
                   >
                     <div className="nn-toggle-track">
                       <div className="nn-toggle-thumb"></div>
                     </div>
                     <span className="nn-toggle-label">
                       <Star size={14} fill={formData.isFeatured ? "currentColor" : "none"} className="inline mr-1" /> NỔI BẬT
                     </span>
                   </div>

                   <div className="h-10 w-[1px] bg-white/10 mx-2"></div>

                   <div className="nn-status-switch-group flex-1">
                      <button 
                        type="button"
                        className={`status-chip ${formData.status === 1 ? 'active public' : 'inactive'}`}
                        onClick={() => setFormData(p => ({...p, status: 1}))}
                      >
                        <Eye size={14} /> Công khai
                      </button>
                      <button 
                        type="button"
                        className={`status-chip ${formData.status === 0 ? 'active draft' : 'inactive'}`}
                        onClick={() => setFormData(p => ({...p, status: 0}))}
                      >
                        <EyeOff size={14} /> Lưu nháp
                      </button>
                   </div>
                </div>
              </div>
            </div>

            <div className="nn-col-right">
              <div className="nn-form-section no-bg p-0">
                <div className="nn-section-header">
                  <ImageIcon size={16} className="text-blue-500" />
                  <span>ẢNH ĐẠI DIỆN</span>
                </div>

                <div 
                  className={`nn-banner-dropzone ${!previewImage ? 'is-empty' : ''}`} 
                  style={{ height: '335px' }} 
                  onClick={() => fileInputRef.current?.click()}
                >
                  {previewImage ? (
                    <>
                      <img src={previewImage} alt="Preview" className="nn-image-main" />
                      <div className="nn-image-control-overlay">
                        <div className="control-btn">
                          <Camera size={18} />
                          <span>Thay đổi ảnh bìa</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="nn-empty-state">
                      <div className="pulse-icon">
                        <Camera size={32} className="text-blue-500" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold">Chọn Ảnh Bài Viết</p>
                        <p className="text-xs text-secondary mt-1">Tỉ lệ 16:9</p>
                      </div>
                    </div>
                  )}
                  
                  {isUploading && (
                    <div className="uploading-overlay">
                      <div className="spinner"></div>
                      <span className="text-xs mt-2 font-bold uppercase tracking-widest">ĐANG TẢI...</span>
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

          <div className="nn-form-section no-bg p-0 mt-8">
            <div className="nn-section-header">
              <Layout size={16} className="text-blue-500" />
              <span>NỘI DUNG CHI TIẾT</span>
            </div>
            <textarea 
              name="content"
              className="nn-refined-input min-h-[280px]"
              placeholder="Bắt đầu viết nội dung tại đây..."
              value={formData.content}
              onChange={handleInputChange}
              style={{ fontFamily: 'inherit', lineHeight: '1.8', fontSize: '1rem' }}
            />
          </div>

          <div className="nn-modal-actions-refined mt-8">
            <button type="button" className="nn-btn-cancel" onClick={onClose} disabled={isSubmitting}>
              Hủy bỏ
            </button>
            <button type="submit" className="nn-btn-submit" disabled={isSubmitting || isUploading}>
              {isSubmitting ? (
                 <span className="flex items-center gap-2">
                    <div className="loader-small"></div> Đang xử lý...
                 </span>
              ) : (
                <>
                  <ImageIcon size={18} />
                  <span>{post ? 'Cập Nhật Bài Viết' : 'Xuất Bản Ngay'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default PostModal;
