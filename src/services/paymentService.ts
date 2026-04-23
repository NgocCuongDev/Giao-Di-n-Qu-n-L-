import apiClient from './apiClient';

export interface Payment {
  id: number;
  donHangId: number;
  maDonHang?: string;
  ngayThanhToan: string;
  soTien: number;
  phuongThuc: string; // 'tien_mat', 'chuyen_khoan', 'the'
  maGiaoDichThamChieu?: string;
  nhanVienThuId: number;
  tenNhanVienThu?: string;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreatePaymentDto {
  donHangId: number;
  soTien: number;
  phuongThuc: string;
  maGiaoDichThamChieu?: string;
  nhanVienThuId: number;
}

export interface UpdatePaymentDto {
  phuongThuc: string;
  maGiaoDichThamChieu?: string;
}

const paymentService = {
  getAll: async () => {
    const response = await apiClient.get<Payment[]>('/ThanhToan');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Payment>(`/ThanhToan/${id}`);
    return response.data;
  },

  create: async (data: CreatePaymentDto) => {
    const response = await apiClient.post<Payment>('/ThanhToan', data);
    return response.data;
  },

  update: async (id: number, data: UpdatePaymentDto) => {
    const response = await apiClient.put(`/ThanhToan/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/ThanhToan/${id}`);
    return response.data;
  },
};

export default paymentService;
