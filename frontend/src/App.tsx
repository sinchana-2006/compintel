import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { CompaniesPage } from './pages/CompaniesPage';
import { CompanyPage } from './pages/CompanyPage';
import { ComparePage } from './pages/ComparePage';
import { ExplorePage } from './pages/ExplorePage';
import { LoginPage } from './pages/LoginPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<Layout />}>
            <Route element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} index />
            <Route element={<ProtectedRoute><CompaniesPage /></ProtectedRoute>} path="companies" />
            <Route element={<ProtectedRoute><CompanyPage /></ProtectedRoute>} path="companies/:slug" />
            <Route element={<ProtectedRoute><ComparePage /></ProtectedRoute>} path="compare" />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
