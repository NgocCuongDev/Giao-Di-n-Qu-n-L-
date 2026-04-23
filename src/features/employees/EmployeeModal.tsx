import { useState, useEffect } from 'react';
import { X, Save, UserPlus, Camera, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../services/apiClient';
import employeeService from '../../services/employeeService';
import type { Employee, RegisterStaffDto, UpdateEmployeeDto } from '../../services/employeeService';
import './EmployeeModal.css';

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employee: Employee | null; // null means "Add Mode"
}

const EmployeeModal = ({ isOpen, onClose, onSuccess, employee }: EmployeeModalProps) => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState<RegisterStaffDto>({
    email: '',
    password: '',
    hoTen: '',
    soDienThoai: '',
    role: 'Admin',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (employee) {
      setFormData({
        email: employee.email,
        hoTen: employee.hoTen,
        soDienThoai: employee.soDienThoai || '',
        role: employee.role || 'Admin',
        hinhAnh: employee.hinhAnh || ''
      });
      setPreviewUrl(employee.hinhAnh ? `http://localhost:5231${employee.hinhAnh}` : null);
    } else {
      setFormData({
        email: '',
        password: '',
        hoTen: '',
        soDienThoai: '',
        role: 'Admin',
        hinhAnh: ''
      });
      setPreviewUrl(null);
    }
    setSelectedFile(null);
    setError(null);
  }, [employee, isOpen]);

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
          uploadData.append('folder', 'nhanvien');

          const uploadRes = await apiClient.post('/Upload/Image', uploadData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          // Get the URL from the response - try both 'url' and 'Url'
          currentHinhAnh = uploadRes.data.url || uploadRes.data.Url;
        } catch (uploadErr: any) {
          console.error('File upload failed detail:', uploadErr.response?.data || uploadErr.message);
          throw new Error('Không thể tải ảnh lên. Vui lòng thử lại.');
        } finally {
          setUploading(false);
        }
      }

      // 2. Lưu thông tin nhân viên
      if (employee) {
        const updateData: UpdateEmployeeDto = {
          hoTen: formData.hoTen,
          soDienThoai: formData.soDienThoai,
          hinhAnh: currentHinhAnh,
          role: formData.role
        };
        await employeeService.update(employee.id, updateData);
      } else {
        await employeeService.registerStaff({ ...formData, hinhAnh: currentHinhAnh });
      }
      // 3. Nếu là chính mình đang đăng nhập, cập nhật profile trên header ngay lập tức
      if (employee && employee.appUserId === user?.id) {
        updateProfile(formData.hoTen, currentHinhAnh || '');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving employee:', err);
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
              {employee ? <Save size={20} /> : <UserPlus size={20} />}
            </div>
            <div>
              <h3>{employee ? 'Cập Nhật Nhân Viên' : 'Thêm Nhân Viên Mới'}</h3>
              <p>{employee ? 'Chỉnh sửa thông tin hồ sơ nhân viên' : 'Đăng ký tài khoản nhân viên mới'}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert alert-danger">{error}</div>}
          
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
                {selectedFile || formData.hinhAnh ? 'Thay đổi ảnh' : 'Tải lên ảnh chân dung'}
                <input type="file" hidden accept="image/*" onChange={handleImageChange} disabled={uploading || loading} />
              </label>
              <p className="text-secondary text-xs mt-2">Định dạng: JPG, PNG, WebP. Tối đa 2MB.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Họ Và Tên</label>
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
              <label className="form-label">Email (Tên đăng nhập)</label>
              <input 
                type="email" 
                className="form-control" 
                required 
                disabled={!!employee}
                placeholder="example@salespro.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Số Điện Thoại</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="0xxx xxx xxx"
                value={formData.soDienThoai}
                onChange={(e) => setFormData({...formData, soDienThoai: e.target.value})}
              />
            </div>

            {!employee ? (
              <>
                <div className="form-group">
                  <label className="form-label">Mật Khẩu</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    required 
                    placeholder="Tối thiểu 6 ký tự"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Vai Trò (Role)</label>
                  <select 
                    className="form-control"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Staff">Staff</option>
                    <option value="Editor">Editor</option>
                  </select>
                </div>
              </>
            ) : (
              <div className="form-group">
                <label className="form-label">Vai Trò (Role)</label>
                <select 
                  className="form-control"
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="Admin">Admin</option>
                  <option value="Staff">Staff</option>
                  <option value="Editor">Editor</option>
                </select>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang lưu...' : (employee ? 'Lưu Thay Đổi' : 'Tạo Nhân Viên')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeModal;
