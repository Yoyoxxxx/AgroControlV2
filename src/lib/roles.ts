export type RolUsuario = 'A' | 'S' | 'O';

export type ModuloRuta =
  | '/home'
  | '/entregas'
  | '/inventario'
  | '/lotes'
  | '/cultivos'
  | '/reportes'
  | '/empresas'
  | '/transportistas'
  | '/usuarios';

export interface RolConfig {
  codigo: RolUsuario;
  nombre: string;
  tituloPanel: string;
  descripcionCorta: string;
  badgeStyle: string;
  sidebarBadgeStyle: string;
  rutasPermitidas: ModuloRuta[];
  puedeGestionarEmpresas: boolean;
  puedeGestionarTransportistas: boolean;
  puedeGestionarUsuarios: boolean;
  puedeVerReportes: boolean;
}

/**
 * Normaliza TipUsu desde la base de datos ('A', 'S', 'O', 'Admin', 'Supervisor', etc.)
 * aplicando principio de mínimo privilegio ('O' por defecto).
 */
export function normalizarRol(tipUsu?: string | null): RolUsuario {
  const limpio = (tipUsu ?? '').trim().toUpperCase();
  if (limpio === 'A' || limpio.startsWith('ADMIN')) return 'A';
  if (limpio === 'S' || limpio.startsWith('SUP')) return 'S';
  return 'O';
}

export const ROLES_CONFIG: Record<RolUsuario, RolConfig> = {
  A: {
    codigo: 'A',
    nombre: 'Administrador',
    tituloPanel: 'Panel de Administración',
    descripcionCorta: 'Control total del sistema, personal, catálogos y reportes',
    badgeStyle: 'bg-emerald-950 text-emerald-200 border-emerald-800',
    sidebarBadgeStyle: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30',
    rutasPermitidas: [
      '/home',
      '/entregas',
      '/inventario',
      '/lotes',
      '/cultivos',
      '/reportes',
      '/empresas',
      '/transportistas',
      '/usuarios',
    ],
    puedeGestionarEmpresas: true,
    puedeGestionarTransportistas: true,
    puedeGestionarUsuarios: true,
    puedeVerReportes: true,
  },
  S: {
    codigo: 'S',
    nombre: 'Supervisor',
    tituloPanel: 'Panel de Supervisión',
    descripcionCorta: 'Seguimiento operativo, alertas de inventario y reportes mensuales',
    badgeStyle: 'bg-sky-50 text-sky-800 border-sky-200',
    sidebarBadgeStyle: 'bg-sky-400/20 text-sky-200 border-sky-400/30',
    rutasPermitidas: [
      '/home',
      '/entregas',
      '/inventario',
      '/lotes',
      '/cultivos',
      '/reportes',
      '/empresas',
      '/transportistas',
    ],
    puedeGestionarEmpresas: true,
    puedeGestionarTransportistas: true,
    puedeGestionarUsuarios: false,
    puedeVerReportes: true,
  },
  O: {
    codigo: 'O',
    nombre: 'Operador',
    tituloPanel: 'Estación de Operador',
    descripcionCorta: 'Registro diario de entregas, control de lotes e inventario en campo',
    badgeStyle: 'bg-amber-50 text-amber-800 border-amber-200',
    sidebarBadgeStyle: 'bg-amber-400/20 text-amber-200 border-amber-400/30',
    rutasPermitidas: ['/home', '/entregas', '/inventario', '/lotes'],
    puedeGestionarEmpresas: false,
    puedeGestionarTransportistas: false,
    puedeGestionarUsuarios: false,
    puedeVerReportes: false,
  },
};

export function getRolConfig(tipUsu?: string | null): RolConfig {
  return ROLES_CONFIG[normalizarRol(tipUsu)];
}

export function tieneAccesoARuta(
  tipUsu: string | null | undefined,
  ruta: ModuloRuta
): boolean {
  return getRolConfig(tipUsu).rutasPermitidas.includes(ruta);
}
