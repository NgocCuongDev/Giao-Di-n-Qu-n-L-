import axios from 'axios';

// Định nghĩa interface cho dữ liệu in hóa đơn
export interface InvoiceData {
  id: number;
  code: string;
  date: string;
  status: string;
  totalAmount: number;
  discount: number;
  tax: number;
  finalAmount: number;
  paymentMethod: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    email: string;
  };
  staff: {
    name: string;
  };
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
}

export const printInvoice = async (orderId: number) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const invoiceWindow = window.open('', '_blank', 'width=800,height=900');
  if (!invoiceWindow) return;

  // Thêm trạng thái Loading vào cửa sổ mới
  invoiceWindow.document.write('<div style="font-family: sans-serif; text-align: center; padding-top: 100px;"><h1>Đang chuẩn bị hóa đơn...</h1></div>');

  try {
    // 🎯 GỌI API RIÊNG ĐỂ LẤY DỮ LIỆU IN HÓA ĐƠN
    const token = localStorage.getItem('token'); // Đã sửa từ auth_token sang token
    const response = await axios.get(`http://localhost:5231/api/order/${orderId}/print`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const data: InvoiceData = response.data;

    const itemsHtml = data.items?.map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee; font-size: 14px;">${item.productName}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center; font-size: 14px;">${item.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; font-size: 14px;">${formatCurrency(item.price)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: bold; font-size: 14px;">${formatCurrency(item.total)}</td>
      </tr>
    `).join('') || '<tr><td colspan="4" style="text-align:center; padding:20px;">Không có dữ liệu sản phẩm</td></tr>';

    const html = `
      <html>
        <head>
          <title>Hóa đơn ${data.code}</title>
          <style>
            body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #333; line-height: 1.6; padding: 0; margin: 0; background: #f4f4f4; }
            .invoice-container { max-width: 800px; margin: 20px auto; background: #fff; padding: 40px; box-shadow: 0 0 20px rgba(0,0,0,0.1); border-radius: 8px; }
            .header { display: flex; justify-content: space-between; border-bottom: 3px solid #ee4d2d; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { color: #ee4d2d; font-size: 32px; font-weight: 800; letter-spacing: -1px; }
            .shop-info { text-align: right; font-size: 13px; color: #666; }
            .invoice-title { text-align: center; margin-bottom: 40px; }
            .invoice-title h1 { margin: 0; color: #222; font-size: 28px; text-transform: uppercase; letter-spacing: 2px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .info-section h3 { border-bottom: 2px solid #f0f0f0; padding-bottom: 10px; margin-bottom: 15px; font-size: 16px; color: #ee4d2d; text-transform: uppercase; }
            .info-row { margin-bottom: 8px; font-size: 14px; display: flex; }
            .info-label { font-weight: 600; width: 110px; color: #777; flex-shrink: 0; }
            .info-value { color: #333; font-weight: 500; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { background: #fdfdfd; padding: 15px 12px; text-align: left; border-bottom: 2px solid #eee; font-size: 13px; text-transform: uppercase; color: #666; }
            .totals { margin-left: auto; width: 320px; border-top: 1px solid #eee; padding-top: 10px; }
            .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; color: #555; }
            .grand-total { font-size: 20px; font-weight: 800; color: #ee4d2d; border-top: 2px solid #ee4d2d; margin-top: 10px; padding-top: 15px; }
            .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 30px; }
            .no-print-btn { background: #ee4d2d; color: white; border: none; padding: 12px 40px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 16px; transition: all 0.2s; box-shadow: 0 4px 10px rgba(238, 77, 45, 0.3); }
            .no-print-btn:hover { background: #d73211; transform: translateY(-1px); }
            @media print {
              body { background: #fff; }
              .invoice-container { max-width: 100%; margin: 0; padding: 0; box-shadow: none; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="logo">NNC PHONE STORE</div>
              <div class="shop-info">
                <div style="font-weight: bold; color: #333;">www.nncphone.com</div>
                <div>Hotline: 032.xxx.xxxx</div>
                <div>Địa chỉ: Quận 9, TP. Hồ Chí Minh</div>
              </div>
            </div>
  
            <div class="invoice-title">
              <h1>Hóa Đơn Bán Hàng</h1>
              <div style="color: #666; margin-top: 8px; font-weight: 600;">Số phiếu: ${data.code}</div>
            </div>
  
            <div class="info-grid">
              <div class="info-section">
                <h3>Thông tin người nhận</h3>
                <div class="info-row"><span class="info-label">Khách hàng:</span> <span class="info-value">${data.customer?.name || 'Khách vãng lai'}</span></div>
                <div class="info-row"><span class="info-label">Điện thoại:</span> <span class="info-value">${data.customer?.phone || '---'}</span></div>
                <div class="info-row"><span class="info-label">Địa chỉ:</span> <span class="info-value">${data.customer?.address || '---'}</span></div>
              </div>
              <div class="info-section">
                <h3>Chi tiết giao dịch</h3>
                <div class="info-row"><span class="info-label">Ngày lập:</span> <span class="info-value">${new Date(data.date).toLocaleString('vi-VN')}</span></div>
                <div class="info-row"><span class="info-label">Thanh toán:</span> <span class="info-value" style="text-transform: uppercase;">${data.paymentMethod}</span></div>
                <div class="info-row"><span class="info-label">Nhân viên:</span> <span class="info-value">${data.staff?.name}</span></div>
              </div>
            </div>
  
            <table>
              <thead>
                <tr>
                  <th>Tên sản phẩm</th>
                  <th style="text-align: center;">SL</th>
                  <th style="text-align: right;">Đơn giá</th>
                  <th style="text-align: right;">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
  
            <div class="totals">
              <div class="total-row">
                <span>Tổng tiền hàng:</span>
                <span>${formatCurrency(data.totalAmount)}</span>
              </div>
              <div class="total-row">
                <span>Chiết khấu:</span>
                <span>-${formatCurrency(data.discount)}</span>
              </div>
              <div class="total-row">
                <span>Thuế VAT (0%):</span>
                <span>${formatCurrency(data.tax)}</span>
              </div>
              <div class="total-row grand-total">
                <span>Tổng thanh toán:</span>
                <span>${formatCurrency(data.finalAmount)}</span>
              </div>
            </div>
  
            <div class="footer">
              <p style="font-weight: bold; color: #555; margin-bottom: 5px;">Cảm ơn quý khách đã mua sắm tại NNC PHONE STORE!</p>
              <p>Mọi thắc mắc vui lòng liên hệ hotline để được hỗ trợ nhanh nhất.</p>
            </div>
            
            <div style="margin-top: 40px; text-align: center;" class="no-print">
              <button class="no-print-btn" onclick="window.print()">IN HÓA ĐƠN NGAY</button>
            </div>
          </div>
        </body>
      </html>
    `;

    invoiceWindow.document.open();
    invoiceWindow.document.write(html);
    invoiceWindow.document.close();
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu hóa đơn:", error);
    invoiceWindow.document.body.innerHTML = `
      <div style="color: red; text-align: center; padding: 50px; font-family: sans-serif;">
        <h2>Lỗi không thể tải dữ liệu hóa đơn</h2>
        <p>Vui lòng kiểm tra lại kết nối hoặc quyền truy cập của bạn.</p>
        <button onclick="window.close()">Đóng cửa sổ</button>
      </div>
    `;
  }
};
