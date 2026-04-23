import { useState, useEffect } from 'react';
import { X, Save, Edit3, PlusSquare, BookOpen, User } from 'lucide-react';
import debtService from '../../services/debtService';
import type { Debt, CreateDebtDto, UpdateDebtDto } from '../../services/debtService';
import customerService from '../../services/customerService';
import type { Customer } from '../../services/customerService';
import orderService from '../../services/orderService';
import type { Order } from '../../services/orderService';
import './DebtModal.css';

interface DebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  debt: Debt | null; // null means "Add Mode"
}
const DebtModal = ({ isOpen, onClose, onSuccess, debt }: DebtModalProps) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'debt' | 'payment'>('debt');

  const [formData, setFormData] = useState<CreateDebtDto>({
    khachHangId: 0,
    donHangId: undefined,
    soTienNo: 0,
    soTienTra: 0,
    ghiChu: ''
  });

  useEffect(() => {
    if (!isOpen) return;

    const loadData = async () => {
      try {
        const [customerList, orderList] = await Promise.all([
          customerService.getAll(),
          orderService.getAll()
        ]);
        setCustomers(customerList);
        setOrders(orderList);
      } catch (err) {
        console.error('Failed to load data for debt modal', err);
      }
    };

    loadData();

    if (debt) {
      setFormData({
        khachHangId: debt.khachHangId,
        donHangId: debt.donHangId || undefined,
        soTienNo: debt.soTienNo,
        soTienTra: debt.soTienTra,
        ghiChu: debt.ghiChu || ''
      });
      // Detect type
      setActionType(debt.soTienNo > 0 ? 'debt' : 'payment');
    } else {
      setFormData({
        khachHangId: 0,
        donHangId: undefined,
        soTienNo: 0,
        soTienTra: 0,
        ghiChu: ''
      });
      setActionType('debt');
    }
    setError(null);
  }, [debt, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Prepare data based on action type
    const submitData: CreateDebtDto = {
      ...formData,
      soTienNo: actionType === 'debt' ? formData.soTienNo : 0,
      soTienTra: actionType === 'payment' ? formData.soTienTra : 0,
    };

    try {
      if (debt) {
        const updateData: UpdateDebtDto = {
          ghiChu: formData.ghiChu
        };
        await debtService.update(debt.id, updateData);
      } else {
        await debtService.create(submitData);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving debt record:', err);
      setError(err.response?.data || 'Có lỗi xảy ra khi lưu trữ thông tin công nợ.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass animate-fade-in" style={{ maxWidth: '550px' }}>
        <div className="modal-header">
          <div className="modal-title-area">
            <div className="icon-badge">
              {debt ? <Edit3 size={20} /> : <BookOpen size={20} />}
            </div>
            <div>
              <h3>{debt ? 'Cập Nhật Ghi Chú Công Nợ' : 'Lập Phiếu Biến Động Công Nợ'}</h3>
              <p>{debt ? 'Chỉnh sửa thuyết minh cho giao dịch' : 'Ghi nhận nợ mới hoặc trả nợ cho khách hàng'}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert alert-danger">{typeof error === 'string' ? error : JSON.stringify(error)}</div>}
          
          <div className="form-grid">
            {!debt && (
              <div className="type-toggle-container full-width">
                <div className="type-toggle">
                  <button 
                    type="button" 
                    className={`toggle-item ${actionType === 'debt' ? 'active' : ''}`}
                    onClick={() => setActionType('debt')}
                  >
                    Ghi Nợ Mới
                  </button>
                  <button 
                    type="button" 
                    className={`toggle-item ${actionType === 'payment' ? 'active' : ''}`}
                    onClick={() => setActionType('payment')}
                  >
                    Khách Trả Nợ
                  </button>
                </div>
              </div>
            )}

            <div className="form-group full-width">
              <label className="form-label">Khách Hàng *</label>
              <select 
                className="form-control"
                value={formData.khachHangId}
                onChange={(e) => setFormData({...formData, khachHangId: Number(e.target.value)})}
                disabled={!!debt}
                required
              >
                <option value={0}>-- Chọn khách hàng --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.hoTen} (Nợ hiện tại: {new Intl.NumberFormat('vi-VN').format(c.congNo)} ₫)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Chọn Đơn Hàng (Nếu liên quan)</label>
              <select 
                className="form-control"
                value={formData.donHangId || 0}
                onChange={(e) => setFormData({...formData, donHangId: Number(e.target.value) || undefined})}
                disabled={!!debt}
              >
                <option value={0}>-- Không liên quan đơn hàng --</option>
                {orders.filter(o => !formData.khachHangId || o.khachHangId === formData.khachHangId).map(o => (
                  <option key={o.id} value={o.id}>
                    {o.maDonHang} - Tổng: {new Intl.NumberFormat('vi-VN').format(o.tongThanhToan)} ₫ ({o.trangThai})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                {actionType === 'debt' ? 'Số Tiền Nợ Thêm *' : 'Số Tiền Khách Trả *'}
              </label>
              <input 
                type="number" 
                className={`form-control font-bold text-xl ${actionType === 'debt' ? 'text-danger' : 'text-success'}`}
                required 
                min="1000"
                placeholder="Nhập số tiền..."
                value={actionType === 'debt' ? formData.soTienNo : formData.soTienTra}
                onChange={(e) => setFormData({
                  ...formData, 
                  soTienNo: actionType === 'debt' ? Number(e.target.value) : 0,
                  soTienTra: actionType === 'payment' ? Number(e.target.value) : 0
                })}
                disabled={!!debt}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Ghi Chú</label>
              <textarea 
                className="form-control" 
                rows={3}
                placeholder="Lý do biến động công nợ..."
                value={formData.ghiChu || ''}
                onChange={(e) => setFormData({...formData, ghiChu: e.target.value})}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || formData.khachHangId === 0}>
              {loading ? 'Đang xử lý...' : (debt ? 'Lưu Thay Đổi' : 'Xác Nhận Ghi Sổ')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DebtModal;
