import { useState, useEffect, useMemo } from 'react';
import { X, Trash2, ShoppingBag, Edit } from 'lucide-react';
import orderService from '../../services/orderService';
import type { CreateOrderDto, CreateChiTietDonHangDto, Order } from '../../services/orderService';
import customerService from '../../services/customerService';
import type { Customer } from '../../services/customerService';
import { productService } from '../../services/productService';
import type { SanPham } from '../../services/productService';
import employeeService from '../../services/employeeService';
import type { Employee } from '../../services/employeeService';
import { useAuth } from '../../contexts/AuthContext';
import './OrderModal.css';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  orderId: number | null; // null means Create Mode
}

const OrderModal = ({ isOpen, onClose, onSuccess, orderId }: OrderModalProps) => {
  const { user } = useAuth();
  
  // Data for creation dropdowns
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<SanPham[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  // Viewing state
  const [existingOrder, setExistingOrder] = useState<Order | null>(null);
  
  // Form State (Create)
  const [khachHangId, setKhachHangId] = useState<number | ''>('');
  const [nhanVienId, setNhanVienId] = useState<number | ''>('');
  const [chietKhau, setChietKhau] = useState<number>(0);
  const [thueVat, setThueVat] = useState<number>(0);
  // Cart items
  const [cart, setCart] = useState<(CreateChiTietDonHangDto & { sanPham?: SanPham })[]>([]);
  
  // Form State (Update)
  const [status, setStatus] = useState<string>('cho_thanh_toan');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Computed Totals for Create Mode
  const tongTienHang = useMemo(() => {
    return cart.reduce((total, item) => {
      const price = item.sanPham?.giaBan || 0;
      return total + price * item.soLuong;
    }, 0);
  }, [cart]);

  const tongThanhToan = useMemo(() => {
    return tongTienHang - chietKhau + thueVat;
  }, [tongTienHang, chietKhau, thueVat]);

  useEffect(() => {
    if (!isOpen) return;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (orderId) {
          // View Mode: Fetch the specific order details
          const order = await orderService.getById(orderId);
          setExistingOrder(order);
          setStatus(order.trangThai);
        } else {
          // Create Mode: Fetch list data
          const [custList, prodList, empList] = await Promise.all([
            customerService.getAll(),
            productService.getAll(),
            employeeService.getAll(),
          ]);
          setCustomers(custList);
          setProducts(prodList);
          setEmployees(empList);

          // Auto-select Employee if we matched the AppUserId
          if (user?.id) {
            const me = empList.find(e => e.appUserId === user.id);
            if (me) setNhanVienId(me.id);
          }
          
          setKhachHangId('');
          setChietKhau(0);
          setThueVat(0);
          setCart([]);
        }
      } catch (err) {
        console.error('Failed to load modal data:', err);
        setError('Lỗi khi tải dữ liệu. Vui lòng tắt và mở lại.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isOpen, orderId, user?.id]);

  const handleAddToCart = (productId: number) => {
    if (!productId) return;
    const prod = products.find(product => product.id === productId);
    if (!prod) return;

    if (prod.soLuongTon <= 0) {
      alert('Sản phẩm này đã hết hàng trong kho!');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.sanPhamId === productId);
      if (existing) {
        return prev.map(item => item.sanPhamId === productId 
          ? { ...item, soLuong: item.soLuong + 1 } 
          : item
        );
      }
      return [...prev, { sanPhamId: productId, soLuong: 1, sanPham: prod }];
    });
  };

  const handleChangeQty = (productId: number, qty: number) => {
    if (qty < 1) return;
    const prod = products.find(product => product.id === productId);
    if (prod && qty > prod.soLuongTon) {
      alert(`Chỉ còn ${prod.soLuongTon} sản phẩm trong kho!`);
      return;
    }

    setCart(prev => prev.map(item => 
      item.sanPhamId === productId ? { ...item, soLuong: qty } : item
    ));
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.sanPhamId !== productId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (orderId) {
        // Update Status
        await orderService.updateStatus(orderId, { trangThai: status });
      } else {
        // Create Order
        if (!khachHangId || !nhanVienId) {
          throw new Error('Vui lòng chọn thông tin khách hàng và nhân viên.');
        }
        if (cart.length === 0) {
          throw new Error('Đơn hàng phải có ít nhất 1 sản phẩm.');
        }

        const data: CreateOrderDto = {
          khachHangId: Number(khachHangId),
          nhanVienId: Number(nhanVienId),
          chietKhau: Number(chietKhau) || 0,
          thueVat: Number(thueVat) || 0,
          chiTietDonHangs: cart.map(c => ({
            sanPhamId: c.sanPhamId,
            soLuong: c.soLuong
          }))
        };

        await orderService.create(data);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving order:', err);
      // Try to parse out the exception message from backend if its a string
      const errMsg = err.response && typeof err.response.data === 'string' 
        ? err.response.data 
        : err.message || 'Có lỗi xảy ra khi lưu đơn hàng.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content large-modal glass animate-fade-in">
        <div className="modal-header">
          <div className="modal-title-area">
            <div className="icon-badge">
              {orderId ? <Edit size={20} /> : <ShoppingBag size={20} />}
            </div>
            <div>
              <h3>{orderId ? `Thông tin Đơn Hàng #${existingOrder?.maDonHang || ''}` : 'Tạo Đơn Hàng Mới'}</h3>
              <p>{orderId ? 'Cập nhật trạng thái đơn hàng' : 'Chọn sản phẩm và thanh toán'}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="alert alert-danger mb-4">{error}</div>}
          
          {loading && !existingOrder && cart.length === 0 ? (
             <div className="loading-state h-32"><div className="loading-spinner"></div></div>
          ) : orderId && existingOrder ? (
            /* VIEW & UPDATE STATUS MODE */
            <div className="view-mode">
              <div className="order-details-grid mb-6">
                <div className="detail-box glass-panel">
                  <div className="text-sm text-secondary">Khách Hàng</div>
                  <div className="font-semibold">{existingOrder.tenKhachHang || 'Khách vãng lai'}</div>
                </div>
                <div className="detail-box glass-panel">
                  <div className="text-sm text-secondary">Nhân Viên Phụ Trách</div>
                  <div className="font-semibold">{existingOrder.tenNhanVien || '---'}</div>
                </div>
                <div className="detail-box glass-panel">
                  <div className="text-sm text-secondary">Tổng Thanh Toán</div>
                  <div className="font-semibold text-success text-xl">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(existingOrder.tongThanhToan)}
                  </div>
                </div>
              </div>

              <h4 className="mb-2 font-semibold">Sản phẩm trong đơn</h4>
              <table className="data-table mb-6">
                <thead>
                  <tr>
                    <th>Sản Phẩm</th>
                    <th className="text-center">Số Lượng</th>
                    <th className="text-right">Đơn Giá</th>
                    <th className="text-right">Thành Tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {existingOrder.chiTietDonHangs?.map(itm => (
                    <tr key={itm.id}>
                      <td>{itm.tenSanPham}</td>
                      <td className="text-center">{itm.soLuong}</td>
                      <td className="text-right">{new Intl.NumberFormat('vi-VN').format(itm.donGia)} ₫</td>
                      <td className="text-right font-medium">{new Intl.NumberFormat('vi-VN').format(itm.thanhTien)} ₫</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <form id="order-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Cập Nhật Trạng Thái Đơn Hàng</label>
                  <select 
                    className="form-control"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="cho_thanh_toan">Chờ thanh toán</option>
                    <option value="da_thanh_toan">Đã thanh toán (Hoàn tất)</option>
                    <option value="da_huy">Đã hủy</option>
                  </select>
                </div>
              </form>
            </div>
          ) : (
            /* CREATE MODE */
            <form id="order-form" onSubmit={handleSubmit} className="create-mode">
              <div className="form-sections">
                {/* Section Left: User & Settings */}
                <div className="form-section-left">
                  <h4 className="section-title">Thông tin giao dịch</h4>
                  
                  <div className="form-group">
                    <label className="form-label">Khách Hàng *</label>
                    <select 
                      className="form-control"
                      value={khachHangId}
                      onChange={(e) => setKhachHangId(e.target.value === '' ? '' : Number(e.target.value))}
                      required
                    >
                      <option value="">-- Chọn khách hàng --</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.maKhachHang} - {c.hoTen}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nhân Viên Bán Hàng *</label>
                    <select 
                      className="form-control"
                      value={nhanVienId}
                      onChange={(e) => setNhanVienId(e.target.value === '' ? '' : Number(e.target.value))}
                      required
                    >
                      <option value="">-- Chọn nhân viên --</option>
                      {employees.map(e => (
                        <option key={e.id} value={e.id}>{e.maNhanVien} - {e.hoTen}</option>
                      ))}
                    </select>
                  </div>

                  <hr className="divider" />
                  
                  <div className="form-group">
                    <label className="form-label">Chiết khấu (VND)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      min="0"
                      value={chietKhau}
                      onChange={(e) => setChietKhau(Number(e.target.value))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phụ thu / Thuế VAT (VND)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      min="0"
                      value={thueVat}
                      onChange={(e) => setThueVat(Number(e.target.value))}
                    />
                  </div>

                  <div className="checkout-summary mt-4 glass-panel">
                    <div className="summary-row">
                      <span>Tổng tiền hàng:</span>
                      <span>{new Intl.NumberFormat('vi-VN').format(tongTienHang)} ₫</span>
                    </div>
                    <div className="summary-row">
                      <span>Chiết khấu:</span>
                      <span className="text-danger">-{new Intl.NumberFormat('vi-VN').format(chietKhau)} ₫</span>
                    </div>
                    <div className="summary-row">
                      <span>Thuế/Phụ thu:</span>
                      <span>+{new Intl.NumberFormat('vi-VN').format(thueVat)} ₫</span>
                    </div>
                    <div className="summary-row summary-total">
                      <span>Khách Cần Trả:</span>
                      <span className="text-success text-2xl font-bold">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(tongThanhToan)}</span>
                    </div>
                  </div>
                </div>

                {/* Section Right: Cart */}
                <div className="form-section-right">
                  <h4 className="section-title">Giỏ Hàng</h4>
                  
                  <div className="product-selector mb-4">
                    <select 
                      className="form-control"
                      onChange={(e) => {
                        handleAddToCart(Number(e.target.value));
                        e.target.value = ""; // Reset after select
                      }}
                    >
                      <option value="">+ Chọn sản phẩm để chốt đơn...</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id} disabled={product.soLuongTon <= 0}>
                          {product.tenSanPham} (Kho: {product.soLuongTon}) - {new Intl.NumberFormat('vi-VN').format(product.giaBan)} ₫
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="cart-items-container">
                    {cart.length === 0 ? (
                      <div className="empty-cart text-secondary">
                        <ShoppingBag size={40} className="mb-2 opacity-50" />
                        <div>Chưa có sản phẩm nào trong giỏ.</div>
                      </div>
                    ) : (
                      <div className="cart-list">
                        {cart.map(item => (
                          <div key={item.sanPhamId} className="cart-item glass-panel">
                            {item.sanPham?.hinhAnh ? (
                              <img src={item.sanPham.hinhAnh.startsWith('http') ? item.sanPham.hinhAnh : `http://localhost:5231${item.sanPham.hinhAnh}`} alt="" className="cart-img" />
                            ) : (
                              <div className="cart-img-placeholder">SP</div>
                            )}
                            <div className="cart-info">
                              <div className="cart-name">{item.sanPham?.tenSanPham}</div>
                              <div className="cart-price">{new Intl.NumberFormat('vi-VN').format(item.sanPham?.giaBan || 0)} ₫</div>
                            </div>
                            <div className="cart-qty-ctrl">
                              <input 
                                type="number" 
                                min="1" 
                                className="form-control qty-input"
                                value={item.soLuong}
                                onChange={(e) => handleChangeQty(item.sanPhamId, Number(e.target.value))}
                              />
                            </div>
                            <div className="cart-amount font-semibold">
                              {new Intl.NumberFormat('vi-VN').format((item.sanPham?.giaBan || 0) * item.soLuong)} ₫
                            </div>
                            <button type="button" className="btn-icon btn-icon-danger" onClick={() => handleRemoveFromCart(item.sanPhamId)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
            Đóng
          </button>
          <button type="submit" form="order-form" className="btn btn-primary" disabled={loading || (!orderId && cart.length === 0)}>
            {loading ? 'Đang lưu...' : (orderId ? 'Lưu Trạng Thái' : 'Hoàn Tất Chốt Đơn')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderModal;
