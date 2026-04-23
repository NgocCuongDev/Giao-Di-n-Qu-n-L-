import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Image as ImageIcon, ExternalLink, Eye, EyeOff } from 'lucide-react';
import bannerService, { type Banner } from '../../services/bannerService';
import BannerModal from './BannerModal';
import BannerDetailModal from './BannerDetailModal';
import './BannerList.css';

const BannerList = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [viewedBanner, setViewedBanner] = useState<Banner | null>(null);

  const fetchBanners = async () => {
    setIsLoading(true);
    try {
      const data = await bannerService.getAll();
      setBanners(data);
    } catch (err) {
      console.error('Failed to fetch banners', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleAddBanner = () => {
    setSelectedBanner(null);
    setIsModalOpen(true);
  };

  const handleEditBanner = (banner: Banner) => {
    setSelectedBanner(banner);
    setIsModalOpen(true);
  };

  const handleViewBanner = (banner: Banner) => {
    setViewedBanner(banner);
    setIsDetailOpen(true);
  };

  const handleDetailEdit = (banner: Banner) => {
    setIsDetailOpen(false);
    handleEditBanner(banner);
  };

  const handleDeleteBanner = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa banner này không?')) {
      try {
        await bannerService.delete(id);
        fetchBanners();
      } catch (err) {
        console.error('Failed to delete', err);
      }
    }
  };

  const getImageUrl = (path?: string) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5231${path}`;
  };

  const filteredBanners = banners.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="banner-list-page">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold">Quản Lý Banner</h1>
          <p className="text-secondary">Quản lý các banner quảng cáo và slideshow</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddBanner}>
          <Plus size={20} />
          <span>Thêm Banner</span>
        </button>
      </div>

      <div className="table-toolbar mt-6 glass-panel p-4">
        <div className="search-box max-w-md">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            className="form-control pl-10" 
            placeholder="Tìm theo tên hoặc vị trí..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 glass-panel mt-6">
          <p>Đang tải dữ liệu...</p>
        </div>
      ) : filteredBanners.length === 0 ? (
        <div className="text-center py-12 glass-panel mt-6">
          <p className="text-secondary">Không tìm thấy banner nào.</p>
        </div>
      ) : (
        <div className="banner-grid mt-6">
          {filteredBanners.map(banner => (
            <div key={banner.id} className="banner-card glass-panel animate-fade-in">
              <div 
                className="banner-card-img" 
                onClick={() => handleViewBanner(banner)}
                title="Nhấp để xem chi tiết"
              >
                {banner.image ? (
                  <img src={getImageUrl(banner.image) || undefined} alt={banner.name} />
                ) : (
                  <div className="img-placeholder">
                    <ImageIcon size={40} />
                  </div>
                )}
                
                {/* Hover Overlay for Review/Quick Edit */}
                <div className="banner-card-overlay">
                  <div className="overlay-content">
                    <Edit2 size={24} />
                    <span>Chỉnh sửa chi tiết</span>
                  </div>
                </div>

                <div className="banner-status-badge">
                  {banner.status === 1 ? (
                    <span className="badge badge-success"><Eye size={12} /> Hiện</span>
                  ) : (
                    <span className="badge badge-danger"><EyeOff size={12} /> Ẩn</span>
                  )}
                </div>
              </div>
              
              <div className="banner-card-info p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg leading-tight">{banner.name}</h3>
                  <span className="text-accent font-mono text-sm">#{banner.sortOrder}</span>
                </div>
                
                <p className="text-secondary text-sm line-clamp-2 mb-4">
                  {banner.description || 'Không có mô tả'}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="text-xs bg-white/10 px-2 py-1 rounded">
                    Vị trí: <strong>{banner.position}</strong>
                  </span>
                  {banner.link && (
                    <a href={banner.link} target="_blank" rel="noreferrer" className="text-xs text-accent flex items-center gap-1">
                      <ExternalLink size={12} /> Link
                    </a>
                  )}
                </div>

                <div className="banner-card-actions flex gap-2 pt-4 border-t border-white/10">
                  <button 
                    className="btn btn-secondary flex-1 py-1.5 px-3" 
                    onClick={() => handleEditBanner(banner)}
                  >
                    <Edit2 size={16} />
                    <span>Sửa</span>
                  </button>
                  <button 
                    className="btn btn-danger-soft flex-1 py-1.5 px-3" 
                    onClick={() => handleDeleteBanner(banner.id)}
                  >
                    <Trash2 size={16} />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <BannerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchBanners} 
        banner={selectedBanner} 
      />

      <BannerDetailModal 
        isOpen={isDetailOpen} 
        onClose={() => setIsDetailOpen(false)} 
        banner={viewedBanner} 
        onEdit={handleDetailEdit}
      />
    </div>
  );
};

export default BannerList;
