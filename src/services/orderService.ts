import apiClient from './apiClient';

export interface ChiTietDonHangDto {
  id: number;
  sanPhamId: number;
  tenSanPham?: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
}

export interface Order {
  id: number;
  maDonHang: string;
  khachHangId: number;
  tenKhachHang?: string;
  nhanVienId: number;
  tenNhanVien?: string;
  tongTienHang: number;
  chietKhau: number;
  thueVat: number;
  tongThanhToan: number;
  trangThai: string;
  soDienThoai?: string;
  diaChi?: string;
  phuongThucThanhToan?: string;
  ngayTao: string;
  ngayCapNhat: string;
  chiTietDonHangs: ChiTietDonHangDto[];
}

export interface CreateChiTietDonHangDto {
  sanPhamId: number;
  soLuong: number;
}

export interface CreateOrderDto {
  khachHangId: number;
  nhanVienId: number;
  chietKhau: number;
  thueVat: number;
  chiTietDonHangs: CreateChiTietDonHangDto[];
}

export interface UpdateOrderStatusDto {
  trangThai: string;
}

const orderService = {
  getAll: async () => {
    const response = await apiClient.get<Order[]>('/DonHang');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Order>(`/DonHang/${id}`);
    return response.data;
  },

  create: async (data: CreateOrderDto) => {
    const response = await apiClient.post<Order>('/DonHang', data);
    return response.data;
  },

  updateStatus: async (id: number, data: UpdateOrderStatusDto) => {
    const response = await apiClient.put(`/DonHang/${id}/status`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/DonHang/${id}`);
    return response.data;
  },
};

export default orderService;
