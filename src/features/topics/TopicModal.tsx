import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle, Type, Layers } from 'lucide-react';
import { topicService, type Topic, type CreateTopicDto } from '../../services/cmsService';

interface TopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  topic: Topic | null;
  allTopics: Topic[];
}

const TopicModal = ({ isOpen, onClose, onSave, topic, allTopics }: TopicModalProps) => {
  const [formData, setFormData] = useState<CreateTopicDto>({
    name: '',
    slug: '',
    description: '',
    parentId: null,
    sortOrder: 0,
    status: 1
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (topic) {
        setFormData({
          name: topic.name,
          slug: topic.slug,
          description: topic.description || '',
          parentId: topic.parentId,
          sortOrder: topic.sortOrder,
          status: topic.status
        });
      } else {
        setFormData({
          name: '',
          slug: '',
          description: '',
          parentId: null,
          sortOrder: 0,
          status: 1
        });
      }
      setError(null);
    }
  }, [topic, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === "" ? 0 : parseInt(value)) : value
    }));
  };

  const handleParentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setFormData(prev => ({
      ...prev,
      parentId: val === "" ? null : parseInt(val)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (topic) {
        await topicService.update(topic.id, formData);
      } else {
        await topicService.create(formData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      console.error('Error saving topic:', err);
      const serverError = err.response?.data?.Message || err.response?.data?.message || err.response?.data;
      setError(typeof serverError === 'string' ? serverError : 'Có lỗi xảy ra khi lưu chủ đề.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Filter out the current topic from parents to avoid circular dependency
  const availableParents = allTopics.filter(t => !topic || t.id !== topic.id);

  return createPortal(
    <div className="nn-modal-overlay">
      <div className="nn-modal-content animate-fade-in" style={{ maxWidth: '600px' }}>
        <div className="nn-modal-header">
          <h2>
            <Layers size={26} className="text-blue-500" />
            {topic ? 'Cấu Hình Chủ Đề' : 'Tạo Chủ Đề Mới'}
          </h2>
          <button className="nn-btn-close" onClick={onClose} type="button"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="nn-modal-body">
            {error && (
              <div className="alert-error flex items-center gap-2 mb-6">
                <AlertCircle size={18} /> {error}
              </div>
            )}

            <div className="nn-form-section">
              <div className="nn-form-group mb-6">
                <label className="nn-label">Tên Chủ Đề *</label>
                <div className="relative">
                  <Type className="absolute left-4 top-4 text-slate-500" size={18} />
                  <input
                    name="name"
                    className="nn-input pl-12"
                    required
                    placeholder="Ví dụ: Tin Tức Công Nghệ"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="nn-form-group mb-6">
                <label className="nn-label">Đường Dẫn (Slug)</label>
                <input
                  name="slug"
                  className="nn-input"
                  placeholder="tu-dong-tao-neu-de-trong"
                  value={formData.slug}
                  onChange={handleInputChange}
                />
              </div>

              <div className="nn-form-row">
                <div className="nn-form-group">
                  <label className="nn-label">Chủ Đề Cha</label>
                  <select
                    className="nn-input nn-select"
                    value={formData.parentId || ""}
                    onChange={handleParentChange}
                  >
                    <option value="">-- Không có (Cấp gốc) --</option>
                    {availableParents.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="nn-form-group">
                  <label className="nn-label">Thứ Tự Sắp Xếp</label>
                  <input
                    type="number"
                    name="sortOrder"
                    className="nn-input"
                    value={formData.sortOrder}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="nn-form-group mb-6">
                <label className="nn-label">Mô Tả</label>
                <textarea
                  name="description"
                  className="nn-input"
                  rows={3}
                  placeholder="Mô tả sơ lược về chủ đề..."
                  value={formData.description || ''}
                  onChange={handleInputChange}
                />
              </div>

              <div className="nn-form-group">
                <label className="nn-label">Trạng Thái Hiển Thị</label>
                <div className="status-radio-group">
                  <label className="status-radio-item">
                    <input
                      type="radio"
                      checked={formData.status === 1}
                      onChange={() => setFormData({ ...formData, status: 1 })}
                    />
                    <span>Hoạt động (Hiện)</span>
                  </label>
                  <label className="status-radio-item">
                    <input
                      type="radio"
                      checked={formData.status === 0}
                      onChange={() => setFormData({ ...formData, status: 0 })}
                    />
                    <span>Tạm khóa (Ẩn)</span>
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
              {isSubmitting ? 'Đang lưu...' : (topic ? 'Lưu Thay Đổi' : 'Tạo Chủ Đề')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default TopicModal;
