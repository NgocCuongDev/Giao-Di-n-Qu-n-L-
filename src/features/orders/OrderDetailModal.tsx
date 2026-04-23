import { X, Calendar, User, UserCheck, Package, Hash, DollarSign, Tag, Info, Printer } from 'lucide-react';
import type { Order } from '../../services/orderService';
import { printInvoice } from '../../utils/invoicePrinter';
import './OrderDetailModal.css';

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

const OrderDetailModal = ({ isOpen, onClose, order }: OrderDetailModalProps) => {
  if (!isOpen || !order) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'cho_thanh_toan': return <span className="badge badge-warning">Chờ thanh toán</span>;
      case 'da_thanh_toan': return <span className="badge badge-success">Đã thanh toán</span>;
      case 'da_huy': return <span className="badge badge-danger">Đã hủy</span>;
      default: return <span className="badge badge-outline">{status}</span>;
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass animate-fade-in detail-modal">
        <div className="modal-header">
          <div className="modal-title-area">
            <div className="icon-badge">
              <Package size={20} />
            </div>
            <div>
              <h3>Chi Tiết Đơn Hàng</h3>
              <p>Mã hóa đơn: <span className="font-mono font-bold text-accent">{order.maDonHang}</span></p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body pb-0">
          {/* Summary Information */}
          <div className="info-summary-grid">
            <div className="info-item">
              <div className="info-label"><User size={14} /> Khách hàng</div>
              <div className="info-value">{order.tenKhachHang || 'Khách vãng lai'}</div>
            </div>
            <div className="info-item">
              <div className="info-label"><UserCheck size={14} /> Nhân viên bán</div>
              <div className="info-value">{order.tenNhanVien || '---'}</div>
            </div>
            <div className="info-item">
              <div className="info-label"><Calendar size={14} /> Ngày lập</div>
              <div className="info-value">{new Date(order.ngayTao).toLocaleString('vi-VN')}</div>
            </div>
            <div className="info-item">
              <div className="info-label"><Tag size={14} /> Trạng thái</div>
              <div className="info-value">{getStatusBadge(order.trangThai)}</div>
            </div>
          </div>

          {/* Items Table */}
          <div className="items-table-container mt-6">
            <div className="table-header-row">
              <h4 className="flex items-center gap-2">
                <Hash size={16} /> Danh sách sản phẩm
              </h4>
              <span className="text-secondary text-sm">{order.chiTietDonHangs?.length || 0} mục</span>
            </div>
            <table className="detail-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th className="text-center">SL</th>
                  <th className="text-right">Đơn giá</th>
                  <th className="text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {order.chiTietDonHangs?.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="font-semibold">{item.tenSanPham || 'Sản phẩm không xác định'}</div>
                    </td>
                    <td className="text-center">x{item.soLuong}</td>
                    <td className="text-right">{formatCurrency(item.donGia)}</td>
                    <td className="text-right font-bold text-accent">{formatCurrency(item.thanhTien)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="modal-footer detail-footer">
          <div className="total-calculation-area">
            <div className="calc-row">
              <span>Tổng tiền hàng:</span>
              <span className="font-medium">{formatCurrency(order.tongTienHang)}</span>
            </div>
            <div className="calc-row text-danger">
              <span>Chiết khấu:</span>
              <span>-{formatCurrency(order.chietKhau)}</span>
            </div>
            <div className="calc-row">
              <span>Thuế VAT:</span>
              <span>+{formatCurrency(order.thueVat)}</span>
            </div>
            <div className="calc-row total-row mt-2 pt-2 border-t">
              <div className="flex items-center gap-2">
                <DollarSign size={20} className="text-success" />
                <span className="text-lg font-bold">Tổng Thanh Toán</span>
              </div>
              <span className="text-2xl font-bold text-success">
                {formatCurrency(order.tongThanhToan)}
              </span>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button className="btn btn-outline flex items-center gap-2" onClick={() => printInvoice(order.id)}>
              <Printer size={18} />
              <span>Xuất Hóa Đơn</span>
            </button>
            <button className="btn btn-primary px-8" onClick={onClose}>Đóng</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
