import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AgroDataProvider } from '../context/AgroDataContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { MainLayout } from '../layouts/MainLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { HomePage } from '../pages/home/HomePage';
import { EntregasPage } from '../pages/entregas/EntregasPage';
import { CultivosPage } from '../pages/cultivos/CultivosPage';
import { UsuariosPage } from '../pages/usuarios/UsuariosPage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRouter() {
  return (
    <AgroDataProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas / Autenticación (Sin Sidebar) */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Rutas protegidas por Supabase Auth (Con Sidebar compartido) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/entregas" element={<EntregasPage />} />
              <Route path="/cultivos" element={<CultivosPage />} />
              <Route path="/usuarios" element={<UsuariosPage />} />
            </Route>
          </Route>

          {/* Redirección por defecto */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AgroDataProvider>
  );
}
