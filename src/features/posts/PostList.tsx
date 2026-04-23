import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Calendar, Tag, Star, Camera } from 'lucide-react';
import { postService, type Post } from '../../services/cmsService';
import PostModal from './PostModal';
import './PostList.css';

const PostList = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const data = await postService.getAll();
      setPosts(data);
    } catch (err) {
      console.error('Failed to fetch posts', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleAddPost = () => {
    setSelectedPost(null);
    setIsModalOpen(true);
  };

  const handleEditPost = (post: Post) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  };

  const handleDeletePost = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài viết này không?')) {
      try {
        await postService.delete(id);
        fetchPosts();
      } catch (err) {
        console.error('Failed to delete', err);
      }
    }
  };

  const getImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5231${path}`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN');
  };

  const filteredPosts = posts.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.topicName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="post-page animate-fade-simple">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Bài Viết</h1>
          <p className="page-subtitle">Quản lý tin tức, blog và nội dung truyền thông hệ thống</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddPost}>
          <Plus size={18} />
          <span>Viết Bài Mới</span>
        </button>
      </div>

      <div className="table-actions glass-panel mt-6">
        <div className="search-box" style={{ maxWidth: '400px' }}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Tìm theo tiêu đề hoặc chủ đề..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="post-grid mt-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center glass-panel">Đang tải dữ liệu...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="col-span-full py-12 text-center glass-panel">Không tìm thấy bài viết nào.</div>
        ) : (
          filteredPosts.map(post => (
            <div key={post.id} className="post-card glass-panel group">
              <div className="post-card-thumb">
                {post.image ? (
                  <img src={getImageUrl(post.image) || ''} alt={post.title} />
                ) : (
                  <div className="thumb-placeholder"><Camera size={32} /></div>
                )}
                {post.isFeatured && (
                  <div className="featured-badge">
                    <Star size={12} fill="currentColor" /> Nổi bật
                  </div>
                )}
                <div className="post-card-status">
                  {post.status === 1 ? (
                    <span className="status-pill status-active">Công khai</span>
                  ) : (
                    <span className="status-pill status-inactive">Nháp</span>
                  )}
                </div>
              </div>

              <div className="post-card-content p-4">
                <div className="flex items-center gap-2 text-xs text-secondary mb-2">
                  <Tag size={12} /> <span className="text-accent">{post.topicName || 'Chưa phân loại'}</span>
                  <span className="opacity-30">|</span>
                  <Calendar size={12} /> {formatDate(post.ngayTao)}
                </div>

                <h3 className="font-bold line-clamp-2 mb-3 group-hover:text-accent transition-colors">
                  {post.title}
                </h3>

                <p className="text-sm text-secondary line-clamp-2 mb-4">
                  {post.description || 'Không có mô tả ngắn...'}
                </p>

                <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
                  <button className="btn-icon-sm" onClick={() => handleEditPost(post)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="btn-icon-sm text-red-400" onClick={() => handleDeletePost(post.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <PostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={fetchPosts}
        post={selectedPost}
      />
    </div>
  );
};

export default PostList;
