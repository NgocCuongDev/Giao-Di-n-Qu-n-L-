import apiClient from './apiClient';

export interface DanhMuc {
  id: number;
  tenDanhMuc: string;
}

export interface SanPham {
  id: number;
  maSanPham: string;
  tenSanPham: string;
  danhMucId?: number;
  tenDanhMuc?: string;
  donViTinh: string;
  giaNhap: number;
  giaBan: number;
  giaGiam?: number;
  soLuongTon: number;
  hinhAnh?: string;
}

export const productService = {
  getAll: async () => {
    const response = await apiClient.get('/SanPham');
    return response.data;
  },
  
  getById: async (id: number) => {
    const response = await apiClient.get(`/SanPham/${id}`);
    return response.data;
  },

  create: async (data: Partial<SanPham>) => {
    const response = await apiClient.post('/SanPham', data);
    return response.data;
  },

  update: async (id: number, data: Partial<SanPham>) => {
    const response = await apiClient.put(`/SanPham/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/SanPham/${id}`);
    return response.data;
  },

  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Make sure we override the default JSON content-type
    const response = await apiClient.post('/Upload/Image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.url;
  },

  getDanhMucs: async () => {
    const response = await apiClient.get('/DanhMuc');
    return response.data;
  }
};
