import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Lock, Mail, Phone, Shield, Store, ArrowLeft } from 'lucide-react';
import apiClient from '../../services/apiClient';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    hoTen: '',
    email: '',
    soDienThoai: '',
    password: '',
    confirmPassword: '',
    role: 'Staff'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.post('/Auth/register-staff', {
        hoTen: formData.hoTen,
        email: formData.email,
        soDienThoai: formData.soDienThoai,
        password: formData.password,
        role: formData.role
      });

      setSuccess('Đăng ký tài khoản thành công! Đang chuyển đến trang đăng nhập...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.Message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Đăng ký thất bại. Email có thể đã được sử dụng.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      {/* Animated background */}
      <div className="register-background">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="register-wrapper">
        {/* Brand */}
        <div className="register-brand animate-fade-in">
          <div className="brand-logo">
            <Store size={48} color="var(--accent-primary)" />
          </div>
          <h1>SalesPro</h1>
          <p>Tạo Tài Khoản Nhân Viên</p>
        </div>

        {/* Card */}
        <div className="register-card glass animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2>Đăng Ký</h2>
          <p className="register-subtitle">Điền đầy đủ thông tin để tạo tài khoản</p>

          {error && <div className="alert-error">{error}</div>}
          {success && <div className="alert-success">{success}</div>}

          <form onSubmit={handleRegister}>
            <div className="form-grid">
              {/* Họ Tên */}
              <div className="form-group full-col">
                <label className="form-label">Họ Và Tên</label>
                <div className="input-with-icon">
                  <User className="input-icon" size={18} />
                  <input
                    type="text"
                    name="hoTen"
                    className="form-control pl-10"
                    placeholder="Nguyễn Văn A"
                    value={formData.hoTen}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email</label>
                <div className="input-with-icon">
                  <Mail className="input-icon" size={18} />
                  <input
                    type="email"
                    name="email"
                    className="form-control pl-10"
                    placeholder="email@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Số điện thoại */}
              <div className="form-group">
                <label className="form-label">Số Điện Thoại</label>
                <div className="input-with-icon">
                  <Phone className="input-icon" size={18} />
                  <input
                    type="text"
                    name="soDienThoai"
                    className="form-control pl-10"
                    placeholder="0xxx xxx xxx"
                    value={formData.soDienThoai}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Vai trò */}
              <div className="form-group full-col">
                <label className="form-label">Vai Trò</label>
                <div className="input-with-icon">
                  <Shield className="input-icon" size={18} />
                  <select
                    name="role"
                    className="form-control pl-10"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="Admin">Admin — Toàn quyền quản trị</option>
                    <option value="Staff">Staff — Nhân viên bán hàng</option>
                  </select>
                </div>
              </div>

              {/* Mật khẩu */}
              <div className="form-group">
                <label className="form-label">Mật Khẩu</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    type="password"
                    name="password"
                    className="form-control pl-10"
                    placeholder="Tối thiểu 6 ký tự"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Xác nhận mật khẩu */}
              <div className="form-group">
                <label className="form-label">Xác Nhận Mật Khẩu</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control pl-10"
                    placeholder="Nhập lại mật khẩu"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary w-full mt-6"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="spinner"></span>
              ) : (
                <>
                  <UserPlus size={20} />
                  <span>Tạo Tài Khoản</span>
                </>
              )}
            </button>
          </form>

          {/* Link về đăng nhập */}
          <div className="register-footer">
            <span>Đã có tài khoản?</span>
            <Link to="/login" className="auth-link">
              <ArrowLeft size={14} />
              Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
