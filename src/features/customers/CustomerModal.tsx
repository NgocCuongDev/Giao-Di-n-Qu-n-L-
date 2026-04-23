import { useState, useEffect } from 'react';
import { X, Save, UserPlus, Camera, Upload } from 'lucide-react';
import apiClient from '../../services/apiClient';
import customerService from '../../services/customerService';
import type { Customer, CreateCustomerDto, UpdateCustomerDto } from '../../services/customerService';
import './CustomerModal.css';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  customer: Customer | null; // null means "Add Mode"
}

const CustomerModal = ({ isOpen, onClose, onSuccess, customer }: CustomerModalProps) => {
  const [formData, setFormData] = useState<CreateCustomerDto>({
    maKhachHang: '',
    hoTen: '',
    soDienThoai: '',
    email: '',
    diaChi: '',
    loaiKhach: 'ban_le',
    hinhAnh: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (customer) {
      setFormData({
        maKhachHang: customer.maKhachHang,
        hoTen: customer.hoTen,
        soDienThoai: customer.soDienThoai,
        email: customer.email || '',
        diaChi: customer.diaChi || '',
        loaiKhach: customer.loaiKhach,
        hinhAnh: customer.hinhAnh || '',
        appUserId: customer.appUserId || undefined,
      });
      setPreviewUrl(customer.hinhAnh ? `http://localhost:5231${customer.hinhAnh}` : null);
    } else {
      setFormData({
        maKhachHang: `KH${Math.floor(Date.now() / 1000).toString().slice(-6)}`,
        hoTen: '',
        soDienThoai: '',
        email: '',
        diaChi: '',
        loaiKhach: 'ban_le',
        hinhAnh: '',
      });
      setPreviewUrl(null);
    }
    setSelectedFile(null);
    setError(null);
  }, [customer, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Chỉ hiển thị ảnh xem trước ngay lập tức bằng blob URL, chưa upload
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let currentHinhAnh = formData.hinhAnh;

    try {
      // 1. Tải ảnh lên nếu có file mới được chọn
      if (selectedFile) {
        setUploading(true);
        try {
          const uploadData = new FormData();
          uploadData.append('file', selectedFile);
          uploadData.append('folder', 'khachhang');

          const uploadRes = await apiClient.post('/Upload/Image', uploadData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          // Get the URL from the response - try both 'url' and 'Url'
          currentHinhAnh = uploadRes.data.url || uploadRes.data.Url;
        } catch (uploadErr: any) {
          console.error('Customer file upload failed detail:', uploadErr.response?.data || uploadErr.message);
          throw new Error('Không thể tải ảnh lên. Vui lòng thử lại.');
        } finally {
          setUploading(false);
        }
      }

      // 2. Lưu thông tin khách hàng
      if (customer) {
        const updateData: UpdateCustomerDto = {
          hoTen: formData.hoTen,
          soDienThoai: formData.soDienThoai,
          email: formData.email,
          diaChi: formData.diaChi,
          loaiKhach: formData.loaiKhach,
          hinhAnh: currentHinhAnh,
        };
        await customerService.update(customer.id, updateData);
      } else {
        await customerService.create({ ...formData, hinhAnh: currentHinhAnh });
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving customer:', err);
      // Ưu tiên hiển thị message cụ thể từ Server, nếu không có mới dùng err.message mặc định
      const serverError = err.response?.data?.Message || err.response?.data?.message || err.response?.data;
      const finalMessage = (typeof serverError === 'string' ? serverError : null) || err.message || 'Có lỗi xảy ra khi lưu thông tin.';
      setError(finalMessage);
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
              {customer ? <Save size={20} /> : <UserPlus size={20} />}
            </div>
            <div>
              <h3>{customer ? 'Cập Nhật Khách Hàng' : 'Thêm Khách Hàng Mới'}</h3>
              <p>{customer ? 'Chỉnh sửa thông tin hồ sơ khách hàng' : 'Tạo mới hồ sơ khách hàng'}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert alert-danger">{typeof error === 'string' ? error : JSON.stringify(error)}</div>}
          
          <div className="avatar-upload-section">
            <div className="avatar-preview glass">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" />
              ) : (
                <div className="avatar-placeholder">
                  <Camera size={40} />
                </div>
              )}
              {uploading && <div className="upload-overlay"><span className="spinner"></span></div>}
            </div>
            <div className="upload-controls">
              <label className="btn btn-outline btn-sm">
                <Upload size={14} />
                {selectedFile || formData.hinhAnh ? 'Thay đổi ảnh' : 'Tải lên ảnh khách hàng'}
                <input type="file" hidden accept="image/*" onChange={handleImageChange} disabled={uploading || loading} />
              </label>
              <p className="text-secondary text-xs mt-2">Định dạng: JPG, PNG, WebP. Tối đa 2MB.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Mã Khách Hàng</label>
              <input 
                type="text" 
                className="form-control" 
                required 
                disabled={!!customer}
                placeholder="Ví dụ: KH001"
                value={formData.maKhachHang}
                onChange={(e) => setFormData({...formData, maKhachHang: e.target.value})}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Họ Và Tên / Tên Đơn Vị</label>
              <input 
                type="text" 
                className="form-control" 
                required 
                placeholder="Nhập họ tên đầy đủ"
                value={formData.hoTen}
                onChange={(e) => setFormData({...formData, hoTen: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Số Điện Thoại</label>
              <input 
                type="text" 
                className="form-control" 
                required
                placeholder="0xxx xxx xxx"
                value={formData.soDienThoai}
                onChange={(e) => setFormData({...formData, soDienThoai: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input 
                type="email" 
                className="form-control" 
                placeholder="example@email.com (Tùy chọn)"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            
            <div className="form-group full-width">
              <label className="form-label">Địa Chỉ</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Số nhà, đường, quận, thành phố..."
                value={formData.diaChi}
                onChange={(e) => setFormData({...formData, diaChi: e.target.value})}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Loại Khách Hàng</label>
              <select 
                className="form-control"
                value={formData.loaiKhach}
                onChange={(e) => setFormData({...formData, loaiKhach: e.target.value})}
              >
                <option value="ban_le">Bán lẻ</option>
                <option value="ban_si">Bán sỉ/Đại lý</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang lưu...' : (customer ? 'Lưu Thay Đổi' : 'Tạo Khách Hàng')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerModal;
