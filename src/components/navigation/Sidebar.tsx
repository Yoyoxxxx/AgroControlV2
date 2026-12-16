import { type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  BarChart3,
  Sprout,
  Layers,
  Warehouse,
  PackageCheck,
  Truck,
  Building2,
  Users,
  LogOut,
  X,
  Leaf,
  ShieldCheck,
} from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import {
  getRolConfig,
  tieneAccesoARuta,
  type ModuloRuta,
} from '../../lib/roles';

export interface NavItem {
  label: string;
  path: ModuloRuta;
  icon: ReactNode;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navOperaciones: NavItem[] = [
  {
    label: 'Inicio',
    path: '/home',
    icon: <Home className="w-5 h-5" />,
  },
  {
    label: 'Entregas',
    path: '/entregas',
    icon: <PackageCheck className="w-5 h-5" />,
  },
  {
    label: 'Inventario',
    path: '/inventario',
    icon: <Warehouse className="w-5 h-5" />,
  },
  {
    label: 'Lotes',
    path: '/lotes',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    label: 'Productos',
    path: '/cultivos',
    icon: <Sprout className="w-5 h-5" />,
  },
  {
    label: 'Reportes',
    path: '/reportes',
    icon: <BarChart3 className="w-5 h-5" />,
  },
];

const navDirectorios: NavItem[] = [
  {
    label: 'Empresas',
    path: '/empresas',
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    label: 'Transportistas',
    path: '/transportistas',
    icon: <Truck className="w-5 h-5" />,
  },
  {
    label: 'Personal',
    path: '/usuarios',
    icon: <Users className="w-5 h-5" />,
  },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const { cerrarSesion, usuarioActual } = useAgroData();

  const rolConfig = getRolConfig(usuarioActual.TipUsu);
  const operacionesPermitidas = navOperaciones.filter((item) =>
    tieneAccesoARuta(usuarioActual.TipUsu, item.path)
  );
  const directoriosPermitidos = navDirectorios.filter((item) =>
    tieneAccesoARuta(usuarioActual.TipUsu, item.path)
  );

  const handleLogout = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  const renderLinks = (items: NavItem[]) =>
    items.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onClose}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            isActive
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-950/30'
              : 'text-emerald-100/75 hover:bg-white/8 hover:text-white'
          }`
        }
      >
        {item.icon}
        <span>{item.label}</span>
      </NavLink>
    ));

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-950 text-white flex flex-col shadow-xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 print:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-950/50 text-emerald-950">
              <Leaf className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white block leading-none">
                AgroControl
              </span>
              <span className="text-[11px] text-emerald-300/80 font-medium">
                Gestión Agrícola
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Badge de Rol Activo */}
        <div className="px-4 pt-4">
          <div
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${rolConfig.sidebarBadgeStyle}`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <span className="block truncate leading-tight">
                Rol: {rolConfig.nombre}
              </span>
            </div>
          </div>
        </div>

        {/* Navegación filtrada por rol */}
        <nav className="flex-1 px-3.5 py-4 space-y-5 overflow-y-auto">
          <div>
            <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/60">
              Operaciones
            </p>
            <div className="space-y-1">
              {renderLinks(operacionesPermitidas)}
            </div>
          </div>

          {directoriosPermitidos.length > 0 && (
            <div>
              <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/60">
                Directorios
              </p>
              <div className="space-y-1">
                {renderLinks(directoriosPermitidos)}
              </div>
            </div>
          )}
        </nav>

        {/* Cerrar sesión */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => void handleLogout()}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-emerald-200/90 hover:bg-rose-500/20 hover:text-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
