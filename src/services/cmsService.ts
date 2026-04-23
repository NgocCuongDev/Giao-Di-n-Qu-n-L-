import apiClient from './apiClient';

// === TOPIC SERVICE ===
export interface Topic {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parentId: number | null;
  sortOrder: number;
  status: number;
  children?: Topic[];
}

export interface CreateTopicDto {
  name: string;
  slug?: string;
  description?: string;
  parentId?: number | null;
  sortOrder: number;
  status: number;
}

export const topicService = {
  getAll: async () => {
    const response = await apiClient.get<Topic[]>('/Topic');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get<Topic>(`/Topic/${id}`);
    return response.data;
  },
  create: async (data: CreateTopicDto) => {
    const response = await apiClient.post<Topic>('/Topic', data);
    return response.data;
  },
  update: async (id: number, data: CreateTopicDto) => {
    const response = await apiClient.put(`/Topic/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/Topic/${id}`);
    return response.data;
  }
};

// === POST SERVICE ===
export interface Post {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  content: string;
  image: string | null;
  topicId: number;
  topicName?: string;
  status: number;
  isFeatured: boolean;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreatePostDto {
  title: string;
  slug?: string;
  description?: string;
  content: string;
  image?: string;
  topicId: number;
  status: number;
  isFeatured: boolean;
}

export const postService = {
  getAll: async () => {
    const response = await apiClient.get<Post[]>('/Post');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get<Post>(`/Post/${id}`);
    return response.data;
  },
  create: async (data: CreatePostDto) => {
    const response = await apiClient.post<Post>('/Post', data);
    return response.data;
  },
  update: async (id: number, data: CreatePostDto) => {
    const response = await apiClient.put(`/Post/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/Post/${id}`);
    return response.data;
  }
};

// === MENU SERVICE ===
export interface Menu {
  id: number;
  name: string;
  link: string | null;
  type: string | null;
  parentId: number | null;
  position: string | null;
  sortOrder: number;
  status: number;
  children?: Menu[];
}

export interface CreateMenuDto {
  name: string;
  link?: string;
  type?: string;
  parentId?: number | null;
  position?: string;
  sortOrder: number;
  status: number;
}

export const menuService = {
  getAll: async () => {
    const response = await apiClient.get<Menu[]>('/Menu');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get<Menu>(`/Menu/${id}`);
    return response.data;
  },
  create: async (data: CreateMenuDto) => {
    const response = await apiClient.post<Menu>('/Menu', data);
    return response.data;
  },
  update: async (id: number, data: CreateMenuDto) => {
    const response = await apiClient.put(`/Menu/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/Menu/${id}`);
    return response.data;
  }
};

// === COMMON UPLOAD SERVICE ===
export const commonService = {
  uploadImage: async (file: File, folder: string = 'posts') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    
    const response = await apiClient.post('/Upload/Image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.url;
  }
};
