import apiClient from './apiClient';

export interface Warehouse {
  id: number;
  tenKho: string;
  diaChi?: string;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreateWarehouseDto {
  tenKho: string;
  diaChi?: string;
}

export interface UpdateWarehouseDto {
  tenKho: string;
  diaChi?: string;
}

const warehouseService = {
  getAll: async () => {
    const response = await apiClient.get<Warehouse[]>('/Kho');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Warehouse>(`/Kho/${id}`);
    return response.data;
  },

  create: async (data: CreateWarehouseDto) => {
    const response = await apiClient.post<Warehouse>('/Kho', data);
    return response.data;
  },

  update: async (id: number, data: UpdateWarehouseDto) => {
    const response = await apiClient.put(`/Kho/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/Kho/${id}`);
    return response.data;
  },
};

export default warehouseService;
