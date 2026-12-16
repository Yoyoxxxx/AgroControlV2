import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AgroDataProvider } from '../context/AgroDataContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { MainLayout } from '../layouts/MainLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { HomePage } from '../pages/home/HomePage';
import { EntregasPage } from '../pages/entregas/EntregasPage';
import { CultivosPage } from '../pages/cultivos/CultivosPage';
import { LotesPage } from '../pages/lotes/LotesPage';
import { InventarioPage } from '../pages/inventario/InventarioPage';
import { EmpresasPage } from '../pages/empresas/EmpresasPage';
import { TransportistasPage } from '../pages/transportistas/TransportistasPage';
import { UsuariosPage } from '../pages/usuarios/UsuariosPage';
import { ReportesPage } from '../pages/reportes/ReportesPage';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export function AppRouter() {
  return (
    <AgroDataProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas / Autenticación (Sin Sidebar) */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Rutas protegidas por sesión y rol (Con Sidebar compartido) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              {/* Módulos operativos: Administrador, Supervisor y Operador */}
              <Route element={<RoleRoute allowedRoles={['A', 'S', 'O']} />}>
                <Route path="/home" element={<HomePage />} />
                <Route path="/entregas" element={<EntregasPage />} />
                <Route path="/inventario" element={<InventarioPage />} />
                <Route path="/lotes" element={<LotesPage />} />
              </Route>

              {/* Módulos de supervisión y catálogos: Administrador y Supervisor */}
              <Route element={<RoleRoute allowedRoles={['A', 'S']} />}>
                <Route path="/cultivos" element={<CultivosPage />} />
                <Route
                  path="/productos"
                  element={<Navigate to="/cultivos" replace />}
                />
                <Route path="/reportes" element={<ReportesPage />} />
                <Route path="/empresas" element={<EmpresasPage />} />
                <Route
                  path="/transportistas"
                  element={<TransportistasPage />}
                />
              </Route>

              {/* Gestión de Personal y Cuentas: Exclusivo Administrador */}
              <Route element={<RoleRoute allowedRoles={['A']} />}>
                <Route path="/usuarios" element={<UsuariosPage />} />
              </Route>
            </Route>
          </Route>

          {/* Redirección por defecto */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AgroDataProvider>
  );
}
