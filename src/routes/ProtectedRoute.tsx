import { Navigate, Outlet } from 'react-router-dom';
import { useAgroData } from '../hooks/useAgroData';

export function ProtectedRoute() {
  const { session, authLoading, loading, usuarios } = useAgroData();

  if (authLoading || (session && loading && usuarios.length === 0)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-semibold text-emerald-800">
          <span className="w-3 h-3 rounded-full bg-emerald-600 animate-ping" />
          <span>
            {authLoading ? 'Verificando sesión...' : 'Cargando perfil y permisos...'}
          </span>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
