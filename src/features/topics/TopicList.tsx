import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Layers } from 'lucide-react';
import { topicService, type Topic } from '../../services/cmsService';
import TopicModal from './TopicModal';
import './TopicList.css';

const TopicList = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  const fetchTopics = async () => {
    setIsLoading(true);
    try {
      const data = await topicService.getAll();
      setTopics(data);
    } catch (err) {
      console.error('Failed to fetch topics', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  const handleAddTopic = () => {
    setSelectedTopic(null);
    setIsModalOpen(true);
  };

  const handleEditTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    setIsModalOpen(true);
  };

  const handleDeleteTopic = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chủ đề này? (Lưu ý: Hành động này không thể hoàn tác)')) {
      try {
        await topicService.delete(id);
        fetchTopics();
      } catch (err) {
        console.error('Failed to delete', err);
      }
    }
  };

  const filteredTopics = topics.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="topic-page animate-fade-simple">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Chủ Đề</h1>
          <p className="page-subtitle">Phân loại nội dung bài viết và tin tức hệ thống</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddTopic}>
          <Plus size={18} />
          <span>Tạo Chủ Đề</span>
        </button>
      </div>

      {/* Table Container */}
      <div className="table-container glass-panel mt-6">
        <div className="table-actions">
          <div className="search-box" style={{ maxWidth: '400px' }}>
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="form-control"
              placeholder="Tìm theo tên chủ đề..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <table className="data-table mt-4">
          <thead>
            <tr>
              <th className="w-16">ID</th>
              <th>Tên Chủ Đề</th>
              <th>Đường Dẫn (Slug)</th>
              <th>Cấp Cha</th>
              <th>Trạng Thái</th>
              <th className="text-right">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8">Đang tải dữ liệu...</td></tr>
            ) : filteredTopics.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8">Không có chủ đề nào được tìm thấy.</td></tr>
            ) : (
              filteredTopics.map((topic) => (
                <tr key={topic.id} className="table-row">
                  <td className="font-mono text-xs opacity-50">#{topic.id}</td>
                  <td>
                    <div className="flex items-center gap-2 font-semibold">
                      <Layers size={14} className="text-accent" />
                      <span>{topic.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-outline text-[10px] opacity-70">/{topic.slug}</span>
                  </td>
                  <td>
                    {topic.parentId ? (
                      <span className="text-xs text-secondary">Cấp con (#{topic.parentId})</span>
                    ) : (
                      <span className="text-xs font-medium text-accent">Gốc (Root)</span>
                    )}
                  </td>
                  <td>
                    {topic.status === 1 ? (
                      <span className="status-pill status-active">Hoạt động</span>
                    ) : (
                      <span className="status-pill status-inactive">Tạm ẩn</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="action-buttons">
                      <button className="btn-icon" title="Cập nhật" onClick={() => handleEditTopic(topic)}>
                        <Edit2 size={15} />
                      </button>
                      <button className="btn-icon btn-icon-danger" title="Xóa" onClick={() => handleDeleteTopic(topic.id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <TopicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={fetchTopics}
        topic={selectedTopic}
        allTopics={topics}
      />
    </div>
  );
};

export default TopicList;
