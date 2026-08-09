import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import App from './App.jsx';
import ProtectedAdminRoute from './admin/components/ProtectedAdminRoute.jsx';
import AdminLayout from './admin/components/AdminLayout.jsx';
import AdminLogin from './admin/pages/AdminLogin.jsx';
import DashboardHome from './admin/pages/DashboardHome.jsx';
import BookingsPage from './admin/pages/BookingsPage.jsx';
import RecruitmentPage from './admin/pages/RecruitmentPage.jsx';
import AnalyticsPage from './admin/pages/AnalyticsPage.jsx';
import './App.css';
import './admin/admin.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<ProtectedAdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="recruitment" element={<RecruitmentPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="account" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);
