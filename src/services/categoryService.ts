import apiClient from './apiClient';

export interface Category {
  id: number;
  tenDanhMuc: string;
  ghiChu?: string;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreateCategoryDto {
  tenDanhMuc: string;
  ghiChu?: string;
}

export interface UpdateCategoryDto {
  tenDanhMuc: string;
  ghiChu?: string;
}

const categoryService = {
  getAll: async () => {
    const response = await apiClient.get<Category[]>('/DanhMuc');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Category>(`/DanhMuc/${id}`);
    return response.data;
  },

  create: async (data: CreateCategoryDto) => {
    const response = await apiClient.post<Category>('/DanhMuc', data);
    return response.data;
  },

  update: async (id: number, data: UpdateCategoryDto) => {
    const response = await apiClient.put(`/DanhMuc/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/DanhMuc/${id}`);
    return response.data;
  },
};

export default categoryService;
