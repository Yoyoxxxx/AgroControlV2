import { Menu, RefreshCw, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { getRolConfig } from '../../lib/roles';

interface HeaderProps {
  onOpenSidebar: () => void;
}

export function Header({ onOpenSidebar }: HeaderProps) {
  const { usuarioActual, session, loading, error, recargarDatos } =
    useAgroData();

  const rolConfig = getRolConfig(usuarioActual.TipUsu);
  const iniciales = `${usuarioActual.NomUsu?.[0] ?? 'U'}${
    usuarioActual.ApeUsu?.[0] ?? ''
  }`.toUpperCase();

  return (
    <header className="h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-10 print:hidden">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        {error ? (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-3 py-1.5 rounded-full">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate max-w-xs">{error}</span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-full">
            <span
              className={`w-2 h-2 rounded-full bg-emerald-500 ${
                loading ? 'animate-ping' : 'animate-pulse'
              }`}
            />
            <span>{loading ? 'Sincronizando...' : 'Sistema en línea'}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void recargarDatos()}
          disabled={loading}
          title="Sincronizar datos"
          className="p-2 rounded-xl text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex items-center gap-3.5">
        <div className="text-right hidden sm:block">
          <div className="flex items-center justify-end gap-2">
            <p className="text-sm font-semibold text-slate-800 leading-tight">
              {usuarioActual.NomUsu} {usuarioActual.ApeUsu}
            </p>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${rolConfig.badgeStyle}`}
            >
              {rolConfig.nombre}
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center justify-end gap-1 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{session?.user?.email ?? rolConfig.nombre}</span>
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
          {iniciales}
        </div>
      </div>
    </header>
  );
}
