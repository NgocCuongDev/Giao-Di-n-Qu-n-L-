import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Menu as MenuIcon, Link as LinkIcon, Layers } from 'lucide-react';
import { menuService, type Menu } from '../../services/cmsService';
import MenuModal from './MenuModal';
import './MenuList.css';

const MenuList = () => {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [positionFilter, setPositionFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);

  const fetchMenus = async () => {
    setIsLoading(true);
    try {
      const data = await menuService.getAll();
      setMenus(data);
    } catch (err) {
      console.error('Failed to fetch menus', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleAddMenu = () => {
    setSelectedMenu(null);
    setIsModalOpen(true);
  };

  const handleEditMenu = (menu: Menu) => {
    setSelectedMenu(menu);
    setIsModalOpen(true);
  };

  const handleDeleteMenu = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa menu này không?')) {
      try {
        await menuService.delete(id);
        fetchMenus();
      } catch (err) {
        console.error('Failed to delete', err);
      }
    }
  };

  const filteredMenus = menus.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (m.link?.toLowerCase().includes(searchTerm.toLowerCase()) || false);
    const matchesPosition = positionFilter === 'all' || m.position === positionFilter;
    return matchesSearch && matchesPosition;
  });

  return (
    <div className="menu-page animate-fade-simple">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Menu</h1>
          <p className="page-subtitle">Quản lý thanh điều hướng trang chủ, chân trang và thanh bên</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddMenu}>
          <Plus size={18} />
          <span>Thêm Menu Item</span>
        </button>
      </div>

      {/* Table Container */}
      <div className="table-container glass-panel mt-6">
        <div className="table-actions flex flex-wrap gap-4">
          <div className="search-box flex-1 max-w-md">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="form-control" 
              placeholder="Tìm theo tên hoặc link..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-secondary whitespace-nowrap">Vị trí:</span>
            <select 
              className="form-control py-1 px-3 text-sm h-10 w-40"
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
            >
              <option value="all">Tất cả vị trí</option>
              <option value="main">Trang chủ (Main)</option>
              <option value="footer">Chân trang (Footer)</option>
              <option value="top">Thanh đỉnh (Top)</option>
            </select>
          </div>
        </div>

        <table className="data-table mt-4">
          <thead>
            <tr>
              <th className="w-16">ID</th>
              <th>Tên Menu</th>
              <th>Liên Kết</th>
              <th>Vị Trí</th>
              <th className="w-24">Thứ Tự</th>
              <th>Trạng Thái</th>
              <th className="text-right">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8">Đang tải dữ liệu...</td></tr>
            ) : filteredMenus.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8">Không có menu nào được tìm thấy.</td></tr>
            ) : (
              filteredMenus.map((menu) => (
                <tr key={menu.id} className="table-row">
                  <td className="font-mono text-xs opacity-50">#{menu.id}</td>
                  <td>
                    <div className="flex items-center gap-2 font-semibold">
                      {menu.parentId ? <Layers size={14} className="opacity-40" /> : <MenuIcon size={16} className="text-accent" />}
                      <span>{menu.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1 text-xs text-secondary">
                      <LinkIcon size={12} /> {menu.link || '#'}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-outline text-[10px] uppercase">{menu.position || 'main'}</span>
                  </td>
                  <td>{menu.sortOrder}</td>
                  <td>
                    {menu.status === 1 ? (
                      <span className="status-pill status-active">Hiển thị</span>
                    ) : (
                      <span className="status-pill status-inactive">Đang ẩn</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="action-buttons">
                      <button className="btn-icon" title="Cập nhật" onClick={() => handleEditMenu(menu)}>
                        <Edit2 size={15} />
                      </button>
                      <button className="btn-icon btn-icon-danger" title="Xóa" onClick={() => handleDeleteMenu(menu.id)}>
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

      <MenuModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchMenus} 
        menu={selectedMenu}
        allMenus={menus}
      />
    </div>
  );
};

export default MenuList;
