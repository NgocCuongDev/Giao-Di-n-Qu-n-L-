import apiClient from './apiClient';

export interface Customer {
  id: number;
  maKhachHang: string;
  hoTen: string;
  soDienThoai: string;
  email: string | null;
  diaChi: string | null;
  loaiKhach: string;
  congNo: number;
  appUserId: string | null;
  hinhAnh: string | null;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreateCustomerDto {
  maKhachHang: string;
  hoTen: string;
  soDienThoai: string;
  email?: string;
  diaChi?: string;
  loaiKhach: string;
  hinhAnh?: string;
  appUserId?: string;
}

export interface UpdateCustomerDto {
  hoTen: string;
  soDienThoai: string;
  email?: string;
  diaChi?: string;
  loaiKhach: string;
  hinhAnh?: string;
}

const customerService = {
  getAll: async () => {
    const response = await apiClient.get<Customer[]>('/KhachHang');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Customer>(`/KhachHang/${id}`);
    return response.data;
  },

  create: async (data: CreateCustomerDto) => {
    const response = await apiClient.post<Customer>('/KhachHang', data);
    return response.data;
  },

  update: async (id: number, data: UpdateCustomerDto) => {
    const response = await apiClient.put(`/KhachHang/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/KhachHang/${id}`);
    return response.data;
  },
};

export default customerService;
