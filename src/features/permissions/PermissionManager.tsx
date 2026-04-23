import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, Save, RotateCcw, Search } from 'lucide-react';
import employeeService, { type Employee } from '../../services/employeeService';
import './PermissionManager.css';

interface SystemFunction {
  id: number;
  code: string;
  name: string;
  description: string;
}

const PermissionManager: React.FC = () => {
  const location = useLocation();
  const preSelectedUserId = (location.state as any)?.userId as string | undefined;

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [functions, setFunctions] = useState<SystemFunction[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const [empData, fnData] = await Promise.all([
        employeeService.getAll(),
        employeeService.getAvailableFunctions(),
      ]);
      setEmployees(empData);
      setFunctions(fnData);
      
      // If navigated with a pre-selected userId, use it; otherwise pick first employee
      const targetId = preSelectedUserId || (empData.length > 0 ? empData[0].appUserId : null);
      if (targetId) {
        handleSelectUser(targetId);
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setErrorMsg(error.message || 'Không thể kết nối đến máy chủ. Hãy thử Tải lại hoặc kiểm tra xem Backend đã khởi động lại chưa.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = async (appUserId: string) => {
    setSelectedUserId(appUserId);
    try {
      const permissions = await employeeService.getUserPermissions(appUserId);
      setUserPermissions(permissions);
    } catch (error) {
      console.error('Error fetching user permissions:', error);
    }
  };

  const togglePermission = (code: string) => {
    if (userPermissions.includes(code)) {
      setUserPermissions(prev => prev.filter(p => p !== code));
    } else {
      setUserPermissions(prev => [...prev, code]);
    }
  };

  const handleSave = async () => {
    if (!selectedUserId) return;
    try {
      setSaving(true);
      await employeeService.assignPermissions(selectedUserId, userPermissions);
      alert('Cập nhật quyền thành công!');
    } catch (error) {
      console.error('Error saving permissions:', error);
      alert('Có lỗi xảy ra khi lưu quyền.');
    } finally {
      setSaving(false);
    }
  };

  const filteredEmployees = employees.filter(e => 
    e.hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.maNhanVien.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedEmployee = employees.find(e => e.appUserId === selectedUserId);

  if (loading) {
    return (
      <div className="permission-loading">
        <div className="loading-spinner"></div>
        <p>Đang tải dữ liệu phân quyền...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="permission-manager animate-fade-in flex items-center justify-center h-full">
        <div className="text-center p-8 glass-panel border-error">
          <ShieldAlert size={48} className="text-error mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2 text-error">Lỗi Tải Dữ Liệu</h2>
          <p className="text-muted mb-4">{errorMsg}</p>
          <button className="btn btn-primary mx-auto" onClick={fetchInitialData}>
            Thử Lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="permission-manager animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Phân Quyền Hệ Thống</h1>
          <p className="page-subtitle">Gán quyền truy cập giao diện linh hoạt cho từng nhân viên</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={fetchInitialData}>
            <RotateCcw size={18} />
            <span>Làm Mới</span>
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSave} 
            disabled={saving || !selectedUserId}
          >
            <Save size={18} />
            <span>{saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
          </button>
        </div>
      </div>

      <div className="permission-grid">
        {/* User Sidebar */}
        <aside className="user-sidebar glass-panel">
          <div className="sidebar-search">
            <Search size={16} className="search-icon" />
            <input 
              type="text" 
              placeholder="Tìm nhân viên..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="user-list">
            {filteredEmployees.map(emp => (
              <div 
                key={emp.id} 
                className={`user-item ${selectedUserId === emp.appUserId ? 'active' : ''}`}
                onClick={() => handleSelectUser(emp.appUserId)}
              >
                <div className="user-avatar">
                  {emp.hoTen.charAt(0)}
                </div>
                <div className="user-text">
                  <div className="user-name">{emp.hoTen}</div>
                  <div className="user-meta">{emp.maNhanVien} • {emp.role}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Permission Content */}
        <main className="permission-content glass-panel">
          {selectedEmployee ? (
            <>
              <div className="content-intro">
                <div className="flex items-center gap-3">
                  <div className="intro-icon">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h3>Quyền truy cập của: {selectedEmployee.hoTen}</h3>
                    <p>Chọn các giao diện và chức năng mà nhân viên này được phép truy cập</p>
                  </div>
                </div>
              </div>

              <div className="permissions-matrix">
                {functions.map(fn => (
                  <div 
                    key={fn.id} 
                    className={`permission-card ${userPermissions.includes(fn.code) ? 'selected' : ''}`}
                    onClick={() => togglePermission(fn.code)}
                  >
                    <div className="card-checkbox">
                      {userPermissions.includes(fn.code) ? <CheckCircle2 size={22} className="text-emerald" /> : <XCircle size={22} className="text-muted" />}
                    </div>
                    <div className="card-info">
                      <div className="fn-name">{fn.name}</div>
                      <div className="fn-code">{fn.code}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="no-selection">
              <ShieldAlert size={48} />
              <p>Vui lòng chọn một nhân viên để thiết lập quyền hạn</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default PermissionManager;
