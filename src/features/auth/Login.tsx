import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, User, Lock, Store, UserPlus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../services/apiClient';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await apiClient.post('/Auth/login', {
        email,
        password
      });

      if (response.data && response.data.token) {
        const data = response.data;
        // Mapping linh hoạt để tránh lỗi Case-Sensitive (PascalCase vs camelCase)
        const token = data.token || data.Token;
        const roles = data.roles || data.Roles || [];
        const userId = data.userId || data.UserId;
        const userEmail = data.email || data.Email || email;
        const hoTen = data.hoTen || data.HoTen || userEmail.split('@')[0];
        const hinhAnh = data.hinhAnh || data.HinhAnh;
        const permissions = data.permissions || data.Permissions || [];

        login(token, { 
          id: userId, 
          roles: roles, 
          email: userEmail, 
          hoTen: hoTen, 
          hinhAnh: hinhAnh,
          permissions: permissions
        });
        navigate('/'); // Redirect to dashboard
      }
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container app-container">
      <div className="login-wrapper">
        <div className="login-brand animate-fade-in">
          <div className="brand-logo">
            <Store size={48} color="var(--accent-primary)" />
          </div>
          <h1>SalesPro</h1>
          <p>Hệ Thống Quản Lý Bán Hàng Cao Cấp</p>
        </div>

        <div className="login-card glass animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2>Đăng Nhập</h2>
          <p className="login-subtitle">Nhập email và mật khẩu để tiếp tục</p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-with-icon">
                <User className="input-icon" size={18} />
                <input
                  type="email"
                  className="form-control pl-10"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mật khẩu</label>
              <div className="input-with-icon">
                <Lock className="input-icon" size={18} />
                <input
                  type="password"
                  className="form-control pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary w-full mt-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="spinner"></span>
              ) : (
                <>
                  <LogIn size={20} />
                  <span>Đăng Nhập</span>
                </>
              )}
            </button>
          </form>

          {/* Link đến trang đăng ký */}
          <div className="login-footer">
            <span>Chưa có tài khoản?</span>
            <Link to="/register" className="auth-link">
              <UserPlus size={14} />
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
      
      <div className="login-background">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>
    </div>
  );
};

export default Login;
