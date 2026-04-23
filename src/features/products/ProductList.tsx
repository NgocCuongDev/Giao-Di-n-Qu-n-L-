import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Image as ImageIcon, Download } from 'lucide-react';
import { productService, type SanPham } from '../../services/productService';
import ProductModal from './ProductModal';
import './ProductList.css';

const ProductList = () => {
  const [products, setProducts] = useState<SanPham[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SanPham | null>(null);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const data = await productService.getAll();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: SanPham) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
      try {
        await productService.delete(id);
        fetchProducts(); // refresh
      } catch (err) {
        console.error('Failed to delete', err);
      }
    }
  };

  // Filter products based on search term
  const filteredProducts = products.filter(p => 
    p.tenSanPham.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.maSanPham.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportExcel = () => {
    // 1. Định nghĩa tiêu đề cột
    const headers = ["Mã SP", "Tên Sản Phẩm", "Danh Mục", "ĐVT", "Giá Nhập", "Giá Bán", "Giá Giảm", "Tồn Kho"];
    
    // 2. Chuyển đổi dữ liệu sang định dạng CSV
    const csvContent = filteredProducts.map(p => [
      `"${p.maSanPham}"`,
      `"${p.tenSanPham}"`,
      `"${p.tenDanhMuc || '---'}"`,
      `"${p.donViTinh}"`,
      p.giaNhap,
      p.giaBan,
      p.giaGiam || 0,
      p.soLuongTon
    ].join(","));

    // 3. Kết hợp tiêu đề và nội dung, thêm BOM để hỗ trợ tiếng Việt trong Excel
    const BOM = "\uFEFF";
    const finalCsv = BOM + headers.join(",") + "\n" + csvContent.join("\n");

    // 4. Tạo Blob và tải về
    const blob = new Blob([finalCsv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `Danh_sach_san_pham_${new Date().toLocaleDateString('vi-VN')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getImageUrl = (path?: string) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5231${path}`;
  };

  return (
    <div className="product-list-page">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold">Quản Lý Sản Phẩm</h1>
          <p className="text-secondary">Xem và cập nhật danh sách kho hàng</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-outline" onClick={handleExportExcel}>
            <Download size={20} />
            <span>Xuất Excel</span>
          </button>
          <button className="btn btn-primary" onClick={handleAddProduct}>
            <Plus size={20} />
            <span>Thêm Mới</span>
          </button>
        </div>
      </div>

      <div className="table-container glass-panel animate-fade-in mt-6">
        <div className="table-toolbar mb-6">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="form-control pl-10" 
              placeholder="Tìm kiếm theo mã hoặc tên sản phẩm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Hình Ảnh</th>
                <th style={{ width: '150px' }}>Mã SP</th>
                <th>Tên Sản Phẩm</th>
                <th style={{ width: '120px' }}>Danh mục</th>
                <th style={{ width: '130px' }} className="text-right">Giá Nhập</th>
                <th style={{ width: '130px' }} className="text-right">Giá Bán</th>
                <th style={{ width: '130px' }} className="text-right">Giá Giảm</th>
                <th style={{ width: '100px' }} className="text-center">Tồn Kho</th>
                <th style={{ width: '100px' }} className="text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="text-center py-8">Đang tải dữ liệu...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-secondary">
                    Không tìm thấy sản phẩm nào.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-img-thumb">
                        {product.hinhAnh ? (
                          <img src={getImageUrl(product.hinhAnh) || undefined} alt={product.tenSanPham} />
                        ) : (
                          <div className="img-placeholder">
                            <ImageIcon size={16} />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="font-medium text-accent">{product.maSanPham}</td>
                    <td className="font-medium">{product.tenSanPham}</td>
                    <td>{product.tenDanhMuc || '---'}</td>
                    <td className="text-right text-secondary">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.giaNhap)}
                    </td>
                    <td className="text-right font-medium">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.giaBan)}
                    </td>
                    <td className="text-right text-accent font-bold">
                      {product.giaGiam ? (
                        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.giaGiam)
                      ) : (
                        <span className="text-muted">---</span>
                      )}
                    </td>
                    <td className="text-center">
                      <span className={`badge ${product.soLuongTon > 0 ? 'badge-success' : 'badge-danger'}`}>
                        {product.soLuongTon} {product.donViTinh}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons justify-end">
                        <button 
                          className="btn-icon btn-edit" 
                          onClick={() => handleEditProduct(product)}
                          title="Sửa"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          className="btn-icon btn-delete" 
                          onClick={() => handleDeleteProduct(product.id)}
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchProducts} 
        product={selectedProduct} 
      />
    </div>
  );
};

export default ProductList;
