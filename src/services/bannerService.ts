import apiClient from './apiClient';

export interface Banner {
  id: number;
  name: string;
  description: string;
  image: string;
  link: string;
  position: string;
  status: number;
  sortOrder: number;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreateBannerDto {
  name: string;
  description?: string;
  image: string;
  link?: string;
  position: string;
  status: number;
  sortOrder: number;
}

const bannerService = {
  getAll: async () => {
    const response = await apiClient.get<Banner[]>('/Banner');
    return response.data;
  },

  getPublic: async () => {
    const response = await apiClient.get<Banner[]>('/Banner/public');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Banner>(`/Banner/${id}`);
    return response.data;
  },

  create: async (data: CreateBannerDto) => {
    const response = await apiClient.post<Banner>('/Banner', data);
    return response.data;
  },

  update: async (id: number, data: CreateBannerDto) => {
    const response = await apiClient.put(`/Banner/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/Banner/${id}`);
    return response.data;
  },
};

export default bannerService;
