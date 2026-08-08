import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import LoginPage from '@/pages/Auth/LoginPage';
import RegisterPage from '@/pages/Auth/RegisterPage';
import DashboardPage from '@/pages/Dashboard/DashboardPage';
import ProductListPage from '@/pages/Products/ProductListPage';
import ProductFormPage from '@/pages/Products/ProductFormPage';
import ServiceListPage from '@/pages/Products/ServiceListPage';
import ServiceFormPage from '@/pages/Products/ServiceFormPage';
import PersonListPage from '@/pages/Persons/PersonListPage';
import PersonFormPage from '@/pages/Persons/PersonFormPage';
import UsersPage from '@/pages/Admin/UsersPage';
import OrderListPage from '@/pages/Orders/OrderListPage';
import OrderFormPage from '@/pages/Orders/OrderFormPage';
import StockPage from '@/pages/Stock/StockPage';
import type { ReactNode } from 'react';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (!accessToken) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function EmployeeRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'visitor') return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardPage />} />

          {/* Products & Services — employee/admin only */}
          <Route path="/products"          element={<EmployeeRoute><ProductListPage /></EmployeeRoute>} />
          <Route path="/products/new"      element={<EmployeeRoute><ProductFormPage /></EmployeeRoute>} />
          <Route path="/products/:id/edit" element={<EmployeeRoute><ProductFormPage /></EmployeeRoute>} />
          <Route path="/services"          element={<EmployeeRoute><ServiceListPage /></EmployeeRoute>} />
          <Route path="/services/new"      element={<EmployeeRoute><ServiceFormPage /></EmployeeRoute>} />
          <Route path="/services/:id/edit" element={<EmployeeRoute><ServiceFormPage /></EmployeeRoute>} />

          {/* Persons — employee/admin only */}
          <Route path="/persons"           element={<EmployeeRoute><PersonListPage /></EmployeeRoute>} />
          <Route path="/persons/new"       element={<EmployeeRoute><PersonFormPage /></EmployeeRoute>} />
          <Route path="/persons/:id/edit"  element={<EmployeeRoute><PersonFormPage /></EmployeeRoute>} />

          {/* Orders — all authenticated users */}
          <Route path="/orders"            element={<OrderListPage />} />
          <Route path="/orders/new"        element={<EmployeeRoute><OrderFormPage /></EmployeeRoute>} />
          <Route path="/orders/:id/edit"   element={<EmployeeRoute><OrderFormPage /></EmployeeRoute>} />

          {/* Stock — employee/admin only */}
          <Route path="/stock"             element={<EmployeeRoute><StockPage /></EmployeeRoute>} />

          {/* Admin only */}
          <Route path="/admin/users"       element={<AdminRoute><UsersPage /></AdminRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
