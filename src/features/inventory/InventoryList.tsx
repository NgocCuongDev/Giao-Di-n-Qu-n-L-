import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, Archive, AlertTriangle, AlertCircle, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import inventoryService from '../../services/inventoryService';
import type { StockLevel, Warehouse } from '../../services/inventoryService';
import InventoryModal from './InventoryModal';
import './InventoryList.css';

const PAGE_SIZE = 7;
const LOW_STOCK_THRESHOLD = 10;

const InventoryList = () => {
  const [stocks, setStocks] = useState<StockLevel[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState<StockLevel | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [stockData, warehouseData] = await Promise.all([
        inventoryService.getAllStocks(),
        inventoryService.getAllWarehouses()
      ]);
      setStocks(stockData);
      setWarehouses(warehouseData);
    } catch (err: any) {
      console.error('Error fetching inventory:', err);
      setError('Không thể tải dữ liệu tồn kho. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, warehouseFilter]);

  const handleAdd = () => {
    setSelectedStock(null);
    setIsModalOpen(true);
  };

  const handleEdit = (stock: StockLevel) => {
    setSelectedStock(stock);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa lượt tồn kho này?')) {
      try {
        await inventoryService.deleteStock(id);
        setStocks(prev => prev.filter(s => s.id !== id));
      } catch (err: any) {
        console.error('Error deleting stock:', err);
        alert('Không thể xóa. Vui lòng thử lại.');
      }
    }
  };

  // --- Computed stats ---
  const totalItems = stocks.reduce((sum, s) => sum + s.soLuong, 0);
  const totalWarehouses = warehouses.length;
  const lowStockCount = stocks.filter(s => s.soLuong < LOW_STOCK_THRESHOLD && s.soLuong > 0).length;
  const outOfStockCount = stocks.filter(s => s.soLuong === 0).length;

  // --- Filtering & Pagination ---
  const filtered = useMemo(() => {
    return stocks.filter(stock => {
      const matchSearch = stock.tenSanPham?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchWarehouse = warehouseFilter === 'all' || stock.khoId.toString() === warehouseFilter;
      return matchSearch && matchWarehouse;
    });
  }, [stocks, searchTerm, warehouseFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="inventory-page animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản Lý Tồn Kho</h1>
          <p className="page-subtitle">Theo dõi số lượng hàng hóa và kiểm kê các kho</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          <span>Thêm/Kiểm Kê Kho</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-blue"><Layers size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Tổng Hàng Hóa Có Sẵn</div>
            <div className="stat-value">{new Intl.NumberFormat('vi-VN').format(totalItems)}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-purple"><Archive size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Các Kho Vận Hành</div>
            <div className="stat-value">{totalWarehouses} kho</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-amber"><AlertTriangle size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Sắp Hết Hàng (&lt; {LOW_STOCK_THRESHOLD})</div>
            <div className="stat-value">{lowStockCount}</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon stat-icon-red"><AlertCircle size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Đã Hết Hàng</div>
            <div className="stat-value text-danger">{outOfStockCount}</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-container glass-panel">
        {error && (
          <div className="alert alert-error">{error}</div>
        )}
        <div className="table-actions">
          {/* Search */}
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Tìm tên sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
            />
          </div>
          {/* Warehouse filter */}
          <div className="warehouse-filter flex gap-2">
            <select
              className="form-control"
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
            >
              <option value="all">Tất cả Kho Vận</option>
              {warehouses.map(w => (
                <option key={w.id} value={w.id.toString()}>{w.tenKho}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Đang tải dữ liệu...</span>
          </div>
        ) : (
          <>
            <table className="data-table mt-4">
              <thead>
                <tr>
                  <th>Sản Phẩm</th>
                  <th>Kho Vận</th>
                  <th className="text-center">Số Lượng</th>
                  <th>Tình Trạng</th>
                  <th>Cập Nhật Cuối</th>
                  <th className="text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((stock) => {
                  const isLow = stock.soLuong < LOW_STOCK_THRESHOLD && stock.soLuong > 0;
                  const isOut = stock.soLuong === 0;

                  return (
                    <tr key={stock.id} className="table-row">
                      <td>
                        <span className="font-semibold">{stock.tenSanPham || '---'}</span>
                      </td>
                      <td>
                        <span className="badge badge-outline">{stock.tenKho || '---'}</span>
                      </td>
                      <td className="text-center">
                        <span className={`font-bold text-lg ${isOut ? 'text-danger' : isLow ? 'text-warning' : 'text-success'}`}>
                          {stock.soLuong}
                        </span>
                      </td>
                      <td>
                        {isOut ? (
                          <span className="badge badge-danger">Hết hàng</span>
                        ) : isLow ? (
                          <span className="badge badge-warning">Sắp hết hàng</span>
                        ) : (
                          <span className="badge badge-success">Còn hàng</span>
                        )}
                      </td>
                      <td>{new Date(stock.ngayCapNhat).toLocaleString('vi-VN')}</td>
                      <td className="text-right">
                        <div className="action-buttons">
                          <button className="btn-icon" title="Cập nhật/Kiểm kê" onClick={() => handleEdit(stock)}>
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="btn-icon btn-icon-danger"
                            title="Xóa"
                            onClick={() => handleDelete(stock.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-state">Không tìm thấy dữ liệu tồn kho.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <span className="pagination-info">
                Hiển thị {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} dòng
              </span>
              <div className="pagination-controls">
                <button
                  className="btn-icon"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`page-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="btn-icon"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <InventoryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchData}
          stock={selectedStock}
          warehouses={warehouses}
        />
      )}
    </div>
  );
};

export default InventoryList;
