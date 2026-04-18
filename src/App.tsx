import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import LoginPage from '@/pages/Auth/LoginPage';
import RegisterPage from '@/pages/Auth/RegisterPage';
import DashboardPage from '@/pages/Dashboard/DashboardPage';
import ProductListPage from '@/pages/Products/ProductListPage';
import ProductFormPage from '@/pages/Products/ProductFormPage';
import PersonListPage from '@/pages/Persons/PersonListPage';
import PersonFormPage from '@/pages/Persons/PersonFormPage';
import UsersPage from '@/pages/Admin/UsersPage';
import OrderListPage from '@/pages/Orders/OrderListPage';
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
          <Route path="/"                     element={<DashboardPage />} />
          <Route path="/products"             element={<ProductListPage />} />
          <Route path="/products/new"         element={<ProductFormPage />} />
          <Route path="/products/:id/edit"    element={<ProductFormPage />} />
          <Route path="/persons"              element={<PersonListPage />} />
          <Route path="/persons/new"          element={<PersonFormPage />} />
          <Route path="/persons/:id/edit"     element={<PersonFormPage />} />
          <Route path="/orders"               element={<OrderListPage />} />
          <Route path="/admin/users"          element={<AdminRoute><UsersPage /></AdminRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
