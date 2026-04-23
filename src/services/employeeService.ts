import apiClient from './apiClient';

export interface Employee {
  id: number;
  maNhanVien: string;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  appUserId: string;
  ngayTao: string;
  ngayCapNhat: string;
  soDonHang: number;
  soThanhToan: number;
  role: string;
  hinhAnh: string | null;
}

export interface UpdateEmployeeDto {
  hoTen: string;
  soDienThoai?: string;
  hinhAnh?: string;
  role?: string;
}

export interface RegisterStaffDto {
  email: string;
  password?: string;
  hoTen: string;
  soDienThoai: string;
  role: string;
  hinhAnh?: string;
}

const employeeService = {
  getAll: async () => {
    const response = await apiClient.get<Employee[]>('/NhanVien');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Employee>(`/NhanVien/${id}`);
    return response.data;
  },

  registerStaff: async (data: RegisterStaffDto) => {
    const response = await apiClient.post('/Auth/register-staff', data);
    return response.data;
  },

  update: async (id: number, data: UpdateEmployeeDto) => {
    const response = await apiClient.put(`/NhanVien/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/NhanVien/${id}`);
    return response.data;
  },

  // --- Permission APIs ---
  getAvailableFunctions: async () => {
    const response = await apiClient.get<any[]>('/Permission/functions');
    return response.data;
  },

  getUserPermissions: async (userId: string) => {
    const response = await apiClient.get<string[]>(`/Permission/user/${userId}`);
    return response.data;
  },

  assignPermissions: async (userId: string, functionCodes: string[]) => {
    const response = await apiClient.post('/Permission/assign', { userId, functionCodes });
    return response.data;
  },
};

export default employeeService;
