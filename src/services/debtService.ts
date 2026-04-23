import apiClient from './apiClient';

export interface Debt {
  id: number;
  khachHangId: number;
  tenKhachHang?: string;
  donHangId?: number;
  maDonHang?: string;
  ngayPhatSinh: string;
  soTienNo: number;
  soTienTra: number;
  soDuCuoi: number;
  ghiChu?: string;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreateDebtDto {
  khachHangId: number;
  donHangId?: number;
  soTienNo: number;
  soTienTra: number;
  ghiChu?: string;
}

export interface UpdateDebtDto {
  ghiChu?: string;
}

const debtService = {
  getAll: async () => {
    const response = await apiClient.get<Debt[]>('/CongNo');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Debt>(`/CongNo/${id}`);
    return response.data;
  },

  create: async (data: CreateDebtDto) => {
    const response = await apiClient.post<Debt>('/CongNo', data);
    return response.data;
  },

  update: async (id: number, data: UpdateDebtDto) => {
    const response = await apiClient.put(`/CongNo/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/CongNo/${id}`);
    return response.data;
  },
};

export default debtService;
