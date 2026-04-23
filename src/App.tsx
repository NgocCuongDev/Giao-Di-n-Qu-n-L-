import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import AdminLayout from './components/layout/AdminLayout';
import DashboardOverview from './features/dashboard/DashboardOverview';
import ProductList from './features/products/ProductList';
import EmployeeList from './features/employees/EmployeeList';

import CustomerList from './features/customers/CustomerList';
import OrderList from './features/orders/OrderList';
import InventoryList from './features/inventory/InventoryList';
import WarehouseList from './features/warehouses/WarehouseList';
import CategoryList from './features/categories/CategoryList';
import PaymentList from './features/payments/PaymentList';
import DebtList from './features/debts/DebtList';
import BannerList from './features/banners/BannerList';
import TopicList from './features/topics/TopicList';
import PostList from './features/posts/PostList';
import MenuList from './features/menus/MenuList';

import PermissionManager from './features/permissions/PermissionManager';

// Protected Route wrapper with Permission support
const ProtectedRoute = ({ children, permissionCode }: { children: React.ReactNode, permissionCode?: string }) => {
  const { isAuthenticated, hasPermission } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If specific permission is required, check it
  if (permissionCode) {
    if (!hasPermission(permissionCode)) {
      // Forbidden - redirect to home or show error
      return <Navigate to="/" replace />; 
    }
  }

  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            
            {/* Business Routes */}
            <Route path="categories" element={<ProtectedRoute permissionCode="categories_manage"><CategoryList /></ProtectedRoute>} />
            <Route path="products" element={<ProtectedRoute permissionCode="products_manage"><ProductList /></ProtectedRoute>} />
            <Route path="customers" element={<ProtectedRoute permissionCode="customers_manage"><CustomerList /></ProtectedRoute>} />
            <Route path="orders" element={<ProtectedRoute permissionCode="orders_manage"><OrderList /></ProtectedRoute>} />
            <Route path="payments" element={<ProtectedRoute permissionCode="payments_manage"><PaymentList /></ProtectedRoute>} />
            <Route path="debts" element={<ProtectedRoute permissionCode="debts_manage"><DebtList /></ProtectedRoute>} />
            <Route path="inventory" element={<ProtectedRoute permissionCode="inventory_manage"><InventoryList /></ProtectedRoute>} />
            <Route path="warehouses" element={<ProtectedRoute permissionCode="warehouses_manage"><WarehouseList /></ProtectedRoute>} />
            
            {/* Content Routes */}
            <Route path="banners" element={<ProtectedRoute permissionCode="banners_manage"><BannerList /></ProtectedRoute>} />
            <Route path="menus" element={<ProtectedRoute permissionCode="menus_manage"><MenuList /></ProtectedRoute>} />
            <Route path="topics" element={<ProtectedRoute permissionCode="topics_manage"><TopicList /></ProtectedRoute>} />
            <Route path="posts" element={<ProtectedRoute permissionCode="posts_manage"><PostList /></ProtectedRoute>} />
            
            {/* Management */}
            <Route path="employees" element={<ProtectedRoute permissionCode="employees_manage"><EmployeeList /></ProtectedRoute>} />
            <Route path="permissions" element={<ProtectedRoute permissionCode="permissions_manage"><PermissionManager /></ProtectedRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
