import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Home, Package, ShoppingCart, Users, Archive, Menu, MapPin, List, CreditCard, BookOpen, FileText, Layers, Anchor, Image as ImageIcon, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './AdminLayout.css';

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: <Home size={20} />, label: 'Tổng Quan', path: '/', permission: 'dashboard_view' },
    { icon: <ShoppingCart size={20} />, label: 'Đơn Hàng', path: '/orders', permission: 'orders_manage' },
    { icon: <CreditCard size={20} />, label: 'Thanh Toán', path: '/payments', permission: 'payments_manage' },
    { icon: <BookOpen size={20} />, label: 'Công Nợ', path: '/debts', permission: 'debts_manage' },
    { icon: <List size={20} />, label: 'Danh Mục', path: '/categories', permission: 'categories_manage' },
    { icon: <Package size={20} />, label: 'Sản Phẩm', path: '/products', permission: 'products_manage' },
    { icon: <Archive size={20} />, label: 'Tồn Kho', path: '/inventory', permission: 'inventory_manage' },
    { icon: <MapPin size={20} />, label: 'Chi Nhánh Kho', path: '/warehouses', permission: 'warehouses_manage' },
    { icon: <ImageIcon size={20} />, label: 'Quản Lý Banner', path: '/banners', permission: 'banners_manage' },
    { icon: <Anchor size={20} />, label: 'Quản Lý Menu', path: '/menus', permission: 'menus_manage' },
    { icon: <Layers size={20} />, label: 'Chủ Đề (Topic)', path: '/topics', permission: 'topics_manage' },
    { icon: <FileText size={20} />, label: 'Bài Viết (Post)', path: '/posts', permission: 'posts_manage' },
    { icon: <Shield size={20} />, label: 'Phân Quyền', path: '/permissions', permission: 'permissions_manage' },
    { icon: <Users size={20} />, label: 'Nhân Viên', path: '/employees', permission: 'employees_manage' },
    { icon: <Users size={20} />, label: 'Khách Hàng', path: '/customers', permission: 'customers_manage' },
  ];

  const { hasPermission } = useAuth();
  const filteredNavItems = navItems.filter(item => {
    return hasPermission(item.permission);
  });

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="sidebar glass border-r">
        <div className="sidebar-header">
          <div className="brand-logo-img">
            <Anchor size={28} color="#6366f1" />
          </div>
          <h2>NNC ADMIN</h2>
        </div>

        <nav className="sidebar-nav">
          {filteredNavItems.map((item, index) => (
            <a
              key={index}
              href={item.path}
              className={`nav-item ${item.path === window.location.pathname ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.path);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="main-wrapper">
        {/* Header */}
        <header className="admin-header glass border-b">
          <div className="header-left">
            <button className="mobile-menu-btn btn-ghost rounded">
              <Menu size={20} />
            </button>
            <div className="page-title">Chào mừng trở lại!</div>
          </div>

          <div className="header-right">
            <div className="user-profile">
              <div className="avatar">
                {user?.hinhAnh ? (
                  <img src={`http://localhost:5231${user.hinhAnh}`} alt={user.hoTen} className="avatar-img" />
                ) : (
                  user?.hoTen?.charAt(0) || 'A'
                )}
              </div>
              <div className="user-info">
                <div className="flex items-center gap-2">
                  <span className="user-name">{user?.hoTen || user?.email || `User ${user?.id?.substring(0, 4)}`}</span>
                  {user?.roles?.map((role, i) => (
                    <span key={i} className={`role-badge ${role.toLowerCase()}`}>
                      {role}
                    </span>
                  ))}
                </div>
                <span className="user-email">{user?.email || 'Hệ thống'}</span>
              </div>
            </div>
            <button onClick={handleLogout} className="btn btn-outline btn-logout">
              <LogOut size={16} />
              <span>Thoát</span>
            </button>
          </div>
        </header>

        {/* Content Page */}
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
