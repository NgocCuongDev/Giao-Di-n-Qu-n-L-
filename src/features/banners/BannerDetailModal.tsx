import { X, Edit2, Link as LinkIcon, Layers, Hash, Sparkles, ExternalLink, Calendar } from 'lucide-react';
import { type Banner } from '../../services/bannerService';
import './BannerDetailModal.css';

interface BannerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: (banner: Banner) => void;
  banner: Banner | null;
}

const BannerDetailModal = ({ isOpen, onClose, onEdit, banner }: BannerDetailModalProps) => {
  if (!isOpen || !banner) return null;

  const getImageUrl = (path?: string) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5231${path}`;
  };

  const statusMap = {
    1: { label: 'Đang hiển thị', class: 'status-active', icon: <Sparkles size={14} /> },
    0: { label: 'Đã tạm ẩn', class: 'status-hidden', icon: <X size={14} /> }
  };

  const status = statusMap[banner.status as keyof typeof statusMap] || statusMap[0];

  return (
    <div className="nn-detail-overlay">
      <div className="nn-detail-modal glass-panel animate-scale-up">
        {/* Close Button UI */}
        <button className="nn-detail-close" onClick={onClose}>
          <X size={24} />
        </button>

        <div className="nn-detail-container">
          {/* Main Visual Section */}
          <div className="nn-detail-visual">
            <div className="nn-detail-img-wrapper">
              <img src={getImageUrl(banner.image) || ''} alt={banner.name} />
              <div className="nn-detail-img-overlay"></div>
            </div>
          </div>

          {/* Info Section */}
          <div className="nn-detail-content">
            <div className="nn-detail-header">
              <div className={`nn-detail-status ${status.class}`}>
                {status.icon}
                <span>{status.label}</span>
              </div>
              <h2 className="nn-detail-title">{banner.name}</h2>
              <p className="nn-detail-desc">{banner.description || 'Không có mô tả chi tiết cho banner này.'}</p>
            </div>

            <div className="nn-detail-specs">
              <div className="spec-item">
                <div className="spec-icon"><Layers size={18} /></div>
                <div className="spec-info">
                  <span className="spec-label">Vị trí hiển thị</span>
                  <span className="spec-value capitalize">{banner.position}</span>
                </div>
              </div>

              <div className="spec-item">
                <div className="spec-icon"><Hash size={18} /></div>
                <div className="spec-info">
                  <span className="spec-label">Thứ tự ưu tiên</span>
                  <span className="spec-value">Mức độ #{banner.sortOrder}</span>
                </div>
              </div>

              {banner.link && (
                <div className="spec-item">
                  <div className="spec-icon"><LinkIcon size={18} /></div>
                  <div className="spec-info">
                    <span className="spec-label">Liên kết hành động</span>
                    <a href={banner.link} target="_blank" rel="noreferrer" className="spec-value link">
                      {banner.link} <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              )}

              <div className="spec-item">
                <div className="spec-icon"><Calendar size={18} /></div>
                <div className="spec-info">
                  <span className="spec-label">Ngày cập nhật</span>
                  <span className="spec-value">Hôm nay</span>
                </div>
              </div>
            </div>

            <div className="nn-detail-actions">
              <button className="nn-detail-btn-edit" onClick={() => onEdit(banner)}>
                <Edit2 size={18} />
                <span>Chỉnh sửa nội dung</span>
              </button>
              <button className="nn-detail-btn-close" onClick={onClose}>
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerDetailModal;
