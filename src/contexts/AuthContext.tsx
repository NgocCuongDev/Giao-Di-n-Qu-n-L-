import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AUTH_LOGOUT_EVENT } from '../services/apiClient';

interface User {
  id: string;
  roles: string[];
  hoTen: string;
  email: string;
  hinhAnh?: string | null;
  permissions: string[]; // MỚI: Danh sách mã quyền chức năng
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
  updateProfile: (hoTen: string, hinhAnh: string) => void;
  hasRole: (roleName: string) => boolean;
  hasPermission: (permissionCode: string) => boolean; // MỚI: Kiểm tra quyền chức năng
  isAdmin: boolean;
  isStaff: boolean;
  isEditor: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  updateProfile: () => {},
  hasRole: () => false,
  hasPermission: () => false,
  isAdmin: false,
  isStaff: false,
  isEditor: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // Kiểm tra tính hợp lệ của dữ liệu cũ (nếu thiếu hoTen nghĩa là session cũ)
        if (parsedUser.id && parsedUser.hoTen) {
          return parsedUser;
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    return null;
  });

  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    if (!window.location.pathname.includes('/login')) {
      window.location.replace('/login');
    }
  }, []);

  // Cập nhật profile (tên & avatar) sau khi chỉnh sửa
  const updateProfile = useCallback((hoTen: string, hinhAnh: string) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, hoTen, hinhAnh };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Lắng nghe sự kiện 401 từ apiClient
  useEffect(() => {
    window.addEventListener(AUTH_LOGOUT_EVENT, logout as EventListener);
    return () => {
      window.removeEventListener(AUTH_LOGOUT_EVENT, logout as EventListener);
    };
  }, [logout]);

  const hasRole = useCallback((roleName: string) => {
    return user?.roles?.some(r => r.toLowerCase() === roleName.toLowerCase()) || false;
  }, [user]);

  const hasPermission = useCallback((code: string) => {
    // Admin toàn quyền
    if (user?.roles?.some(r => r.toLowerCase() === 'admin')) return true;
    return user?.permissions?.includes(code) || false;
  }, [user]);

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    updateProfile,
    hasRole,
    hasPermission,
    isAdmin: hasRole('Admin'),
    isStaff: hasRole('Staff'),
    isEditor: hasRole('Editor'),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
