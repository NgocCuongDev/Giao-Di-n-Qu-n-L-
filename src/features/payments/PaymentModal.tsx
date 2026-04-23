import { useState, useEffect, useMemo } from 'react';
import { X, Edit3, PlusSquare } from 'lucide-react';
import paymentService from '../../services/paymentService';
import type { Payment, CreatePaymentDto, UpdatePaymentDto } from '../../services/paymentService';
import orderService from '../../services/orderService';
import type { Order } from '../../services/orderService';
import employeeService from '../../services/employeeService';
import type { Employee } from '../../services/employeeService';
import { useAuth } from '../../contexts/AuthContext';
import './PaymentModal.css';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  payment: Payment | null; // null means "Add Mode"
}

const PaymentModal = ({ isOpen, onClose, onSuccess, payment }: PaymentModalProps) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [formData, setFormData] = useState<CreatePaymentDto>({
    donHangId: 0,
    soTien: 0,
    phuongThuc: 'tien_mat',
    maGiaoDichThamChieu: '',
    nhanVienThuId: 0
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto calculate remaining balance for selected order
  const selectedOrder = useMemo(() => {
    return orders.find(o => o.id === formData.donHangId);
  }, [orders, formData.donHangId]);

  useEffect(() => {
    if (!isOpen) return;

    const loadData = async () => {
      try {
        const [orderList, empList] = await Promise.all([
          orderService.getAll(),
          employeeService.getAll()
        ]);

        // Cập nhật state
        setOrders(orderList);
        setEmployees(empList);

        if (!payment) {
          // Identify current employee
          let currentEmpId = empList.length > 0 ? empList[0].id : 0;
          if (user?.id) {
            const me = empList.find(e => e.appUserId === user.id);
            if (me) currentEmpId = me.id;
          }

          setFormData(prev => ({
            ...prev,
            nhanVienThuId: currentEmpId,
            donHangId: 0,
            soTien: 0,
            phuongThuc: 'tien_mat',
            maGiaoDichThamChieu: ''
          }));
        }
      } catch (err) {
        console.error('Failed to load modal data', err);
      }
    };

    loadData();

    if (payment) {
      setFormData({
        donHangId: payment.donHangId,
        soTien: payment.soTien,
        phuongThuc: payment.phuongThuc,
        maGiaoDichThamChieu: payment.maGiaoDichThamChieu || '',
        nhanVienThuId: payment.nhanVienThuId
      });
    }
    setError(null);
  }, [payment, isOpen, user?.id]);

  // When order changes, auto-fill amount
  useEffect(() => {
    if (!payment && selectedOrder && formData.soTien === 0) {
      setFormData(prev => ({ ...prev, soTien: selectedOrder.tongThanhToan }));
    }
  }, [selectedOrder, payment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (payment) {
        const updateData: UpdatePaymentDto = {
          phuongThuc: formData.phuongThuc,
          maGiaoDichThamChieu: formData.maGiaoDichThamChieu
        };
        await paymentService.update(payment.id, updateData);
      } else {
        await paymentService.create(formData);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving payment:', err);
      setError(err.response?.data || 'Có lỗi xảy ra khi lưu trữ thông tin thanh toán.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass animate-fade-in" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div className="modal-title-area">
            <div className="icon-badge">
              {payment ? <Edit3 size={20} /> : <PlusSquare size={20} />}
            </div>
            <div>
              <h3>{payment ? 'Cập Nhật Phương Thức Thu' : 'Lập Phiếu Thu Tiền'}</h3>
              <p>{payment ? 'Sửa phương thức thanh toán của đơn hàng' : 'Ghi nhận khách hàng đã thanh toán hóa đơn'}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert alert-danger">{typeof error === 'string' ? error : JSON.stringify(error)}</div>}

          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Chọn Đơn Hàng Cần Trả *</label>
              <select
                className="form-control"
                value={formData.donHangId}
                onChange={(e) => setFormData({ ...formData, donHangId: Number(e.target.value), soTien: 0 })}
                disabled={!!payment}
                required
              >
                <option value={0}>-- Tìm mã / tên đơn hàng --</option>
                {/* Chỉ hiện đơn chưa thanh toán đầy đủ nếu là tạo mới */}
                {orders.filter(o => payment?.donHangId === o.id || o.trangThai !== 'da_thanh_toan').map(o => (
                  <option key={o.id} value={o.id}>
                    {o.maDonHang} - {o.tenKhachHang || 'Khách vãng lai'} - Bill: {new Intl.NumberFormat('vi-VN').format(o.tongThanhToan)} ₫ (Trạng thái: {o.trangThai})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Số Tiền (VND) *</label>
              <input
                type="number"
                className="form-control sum-input text-2xl font-bold text-success"
                required
                min="1000"
                value={formData.soTien || ''}
                readOnly={!!payment} // Khóa nhập tiền ở chế độ edit
                onChange={(e) => setFormData({ ...formData, soTien: Number(e.target.value) })}
              />
              {!!payment && <span className="text-sm text-secondary mt-1">Số tiền đã chốt không thể sửa đổi, chỉ được phép Cập nhật phương thức.</span>}
              {!payment && selectedOrder && formData.soTien < selectedOrder.tongThanhToan && (
                <span className="text-sm text-warning mt-1">Lưu ý: Bạn đang thu ít hơn tổng hóa đơn (Ghi nợ).</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Phương Thức Thanh Toán *</label>
              <select
                className="form-control"
                value={formData.phuongThuc}
                onChange={(e) => setFormData({ ...formData, phuongThuc: e.target.value })}
                required
              >
                <option value="tien_mat">Tiền mặt</option>
                <option value="chuyen_khoan">Chuyển khoản</option>
                <option value="the">Thẻ ngân hàng (Pos)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Nhân Viên Thu Ngân</label>
              <select
                className="form-control"
                value={formData.nhanVienThuId}
                onChange={(e) => setFormData({ ...formData, nhanVienThuId: Number(e.target.value) })}
                disabled={!!payment}
                required
              >
                <option value={0}>-- Chọn người thu --</option>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.hoTen}</option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Mã Giao Dịch / Code Tham Chiếu</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ví dụ: Mã GD VNPAY, Momo, Techcombank..."
                value={formData.maGiaoDichThamChieu || ''}
                onChange={(e) => setFormData({ ...formData, maGiaoDichThamChieu: e.target.value })}
              />
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Hủy Bỏ
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || formData.donHangId === 0 || formData.nhanVienThuId === 0}>
              {loading ? 'Đang xử lý...' : (payment ? 'Cập Nhật Giao Dịch' : 'Xác Nhận Đã Thu Tiền')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
