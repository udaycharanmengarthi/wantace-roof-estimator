import { Navigate, Route, Routes } from 'react-router-dom';
import EstimatorPage from './pages/EstimatorPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminLayoutPage from './pages/AdminLayoutPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminQuestionsPage from './pages/AdminQuestionsPage.jsx';
import AdminPricingPage from './pages/AdminPricingPage.jsx';
import AdminBusinessPage from './pages/AdminBusinessPage.jsx';
import AdminLeadsPage from './pages/AdminLeadsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<EstimatorPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminLayoutPage />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="questions" element={<AdminQuestionsPage />} />
        <Route path="pricing" element={<AdminPricingPage />} />
        <Route path="business" element={<AdminBusinessPage />} />
        <Route path="leads" element={<AdminLeadsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}