import { Link, Outlet } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAgroData } from '../hooks/useAgroData';
import { getRolConfig, normalizarRol, type RolUsuario } from '../lib/roles';

interface RoleRouteProps {
  allowedRoles: RolUsuario[];
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { usuarioActual } = useAgroData();
  const rolActual = normalizarRol(usuarioActual.TipUsu);

  if (!allowedRoles.includes(rolActual)) {
    const rolInfo = getRolConfig(rolActual);

    return (
      <div className="min-h-[65vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm max-w-md w-full p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/80 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Acceso Restringido
            </h2>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              Tu perfil actual tiene el rol{' '}
              <span className="font-semibold text-slate-800">
                {rolInfo.nombre}
              </span>{' '}
              y no cuenta con permisos para acceder a este módulo.
            </p>
          </div>
          <Link
            to="/home"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-semibold shadow-sm transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a mi panel</span>
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
