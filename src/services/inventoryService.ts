import apiClient from './apiClient';

export interface Warehouse {
  id: number;
  tenKho: string;
  diaChi?: string;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface StockLevel {
  id: number;
  sanPhamId: number;
  tenSanPham?: string;
  khoId: number;
  tenKho?: string;
  soLuong: number;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface CreateStockDto {
  sanPhamId: number;
  khoId: number;
  soLuong: number;
}

export interface UpdateStockDto {
  soLuong: number;
}

const inventoryService = {
  // --- Warehouses (Kho) ---
  getAllWarehouses: async () => {
    const response = await apiClient.get<Warehouse[]>('/Kho');
    return response.data;
  },

  // --- Stocks (TonKho) ---
  getAllStocks: async () => {
    const response = await apiClient.get<StockLevel[]>('/TonKho');
    return response.data;
  },

  getStockById: async (id: number) => {
    const response = await apiClient.get<StockLevel>(`/TonKho/${id}`);
    return response.data;
  },

  createStock: async (data: CreateStockDto) => {
    const response = await apiClient.post<StockLevel>('/TonKho', data);
    return response.data;
  },

  updateStock: async (id: number, data: UpdateStockDto) => {
    const response = await apiClient.put(`/TonKho/${id}`, data);
    return response.data;
  },

  deleteStock: async (id: number) => {
    const response = await apiClient.delete(`/TonKho/${id}`);
    return response.data;
  },
};

export default inventoryService;
