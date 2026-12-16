import { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  Search,
  PackageCheck,
  Warehouse,
  Layers,
  Sprout,
  Building2,
  Truck,
} from 'lucide-react';
import type {
  MovimientoMensual,
  TipoMovimiento,
} from '../../lib/reportesUtils';

interface MovimientosMensualesTableProps {
  movimientos: MovimientoMensual[];
  etiquetaMes: string;
}

const FILTROS: { key: 'todos' | TipoMovimiento; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'entrega', label: 'Entregas' },
  { key: 'inventario', label: 'Inventario' },
  { key: 'lote', label: 'Lotes' },
  { key: 'producto', label: 'Productos' },
  { key: 'empresa', label: 'Empresas' },
  { key: 'transportista', label: 'Transportistas' },
];

const TIPO_CONFIG: Record<
  TipoMovimiento,
  { label: string; style: string; icon: typeof PackageCheck }
> = {
  entrega: {
    label: 'Entrega',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: PackageCheck,
  },
  inventario: {
    label: 'Inventario',
    style: 'bg-sky-50 text-sky-800 border-sky-200',
    icon: Warehouse,
  },
  lote: {
    label: 'Lote',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Layers,
  },
  producto: {
    label: 'Producto',
    style: 'bg-teal-50 text-teal-800 border-teal-200',
    icon: Sprout,
  },
  empresa: {
    label: 'Empresa',
    style: 'bg-violet-50 text-violet-800 border-violet-200',
    icon: Building2,
  },
  transportista: {
    label: 'Transportista',
    style: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Truck,
  },
};

export function MovimientosMensualesTable({
  movimientos,
  etiquetaMes,
}: MovimientosMensualesTableProps) {
  const [filtroTipo, setFiltroTipo] = useState<'todos' | TipoMovimiento>(
    'todos'
  );
  const [busqueda, setBusqueda] = useState('');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return movimientos.filter((m) => {
      if (filtroTipo !== 'todos' && m.tipo !== filtroTipo) return false;
      if (!q) return true;
      return (
        m.codigo.toLowerCase().includes(q) ||
        m.titulo.toLowerCase().includes(q) ||
        m.detalle.toLowerCase().includes(q) ||
        m.estadoTexto.toLowerCase().includes(q)
      );
    });
  }, [movimientos, filtroTipo, busqueda]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Detalle de Movimientos — {etiquetaMes}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Historial cronológico completo de operaciones registradas en el mes
          </p>
        </div>

        <div className="relative print:hidden">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Filtrar por código, producto o detalle..."
            className="w-full sm:w-64 pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Pestañas de filtro */}
      <div className="px-5 py-3 bg-slate-50/50 border-b border-slate-100 flex flex-wrap gap-1.5 print:hidden">
        {FILTROS.map((f) => {
          const count =
            f.key === 'todos'
              ? movimientos.length
              : movimientos.filter((m) => m.tipo === f.key).length;
          const activo = filtroTipo === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFiltroTipo(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activo
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              {f.label}{' '}
              <span className={activo ? 'text-emerald-100' : 'text-slate-400'}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {filtrados.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-800">
            Sin movimientos para mostrar
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            No se encontraron registros para {etiquetaMes} con los filtros seleccionados.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Fecha</th>
                <th className="py-3 px-5">Módulo</th>
                <th className="py-3 px-5">Código</th>
                <th className="py-3 px-5">Movimiento y Detalle</th>
                <th className="py-3 px-5">Cantidad / Medida</th>
                <th className="py-3 px-5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtrados.map((mov) => {
                const cfg = TIPO_CONFIG[mov.tipo];
                const Icon = cfg.icon;

                return (
                  <tr
                    key={mov.id}
                    className="hover:bg-emerald-50/30 transition-colors"
                  >
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-600 whitespace-nowrap">
                      {mov.fechaDisplay}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.style}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{cfg.label}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                      {mov.codigo}
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900 text-sm">
                        {mov.titulo}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {mov.detalle}
                      </p>
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span className="text-xs font-bold text-slate-800">
                        {mov.cantidadTexto}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {mov.estadoTexto}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
