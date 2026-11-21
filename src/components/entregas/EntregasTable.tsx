import {
  Eye,
  Pencil,
  Trash2,
  Truck,
  UserCheck,
  PackageCheck,
  Sprout,
  CalendarClock,
} from 'lucide-react';
import type { TabEntregas, TabProducto, TabUsuario } from '../../types/agro';

interface EntregasTableProps {
  entregas: TabEntregas[];
  productos: TabProducto[];
  usuarios: TabUsuario[];
  onSelectEntrega: (entrega: TabEntregas) => void;
  onEditEntrega: (entrega: TabEntregas) => void;
  onDeleteEntrega: (codEntregas: string) => void;
}

export function EntregasTable({
  entregas,
  productos,
  usuarios,
  onSelectEntrega,
  onEditEntrega,
  onDeleteEntrega,
}: EntregasTableProps) {
  const getProducto = (codProducto: string) =>
    productos.find((p) => p.CodProducto === codProducto);

  const getUsuario = (cedUsuario: string) =>
    usuarios.find((u) => u.CedUsuario === cedUsuario);

  const formatFechaHora = (fechEntrega: string) => {
    if (!fechEntrega) return { fecha: '—', hora: '' };
    const date = new Date(fechEntrega);
    if (Number.isNaN(date.getTime())) {
      return { fecha: fechEntrega.slice(0, 10), hora: '' };
    }
    return {
      fecha: date.toLocaleDateString(),
      hora: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  };

  if (entregas.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <PackageCheck className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          Sin entregas registradas
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          No se encontraron entregas que coincidan con los filtros actuales.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Fecha de Entrega</th>
              <th className="py-3.5 px-5">Producto / Cultivo</th>
              <th className="py-3.5 px-5">Cantidad</th>
              <th className="py-3.5 px-5">Personal Receptor</th>
              <th className="py-3.5 px-5">Transportista</th>
              <th className="py-3.5 px-5">Entregado por</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {entregas.map((entrega) => {
              const producto = getProducto(entrega.CodProducto);
              const usuario = getUsuario(entrega.CedUsuario);
              const { fecha, hora } = formatFechaHora(entrega.FechEntrega);

              return (
                <tr
                  key={entrega.CodEntregas}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  {/* Fecha y Hora */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-2 text-slate-800 font-medium">
                      <CalendarClock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{fecha}</span>
                    </div>
                    <div className="text-xs text-slate-400 pl-6">
                      {hora ? `${hora} · ` : ''}#{entrega.CodEntregas.slice(0, 6)}
                    </div>
                  </td>

                  {/* Producto */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-900">
                        {producto ? producto.NombProducto : 'Cultivo'}
                      </span>
                    </div>
                  </td>

                  {/* Cantidad */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="inline-flex items-baseline gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs">
                      {entrega.CantEntrega.toFixed(2)}
                      <span className="font-medium text-emerald-600">
                        {producto?.MedProducto ?? 'unid.'}
                      </span>
                    </span>
                  </td>

                  {/* Personal que recibe */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2 font-semibold text-slate-800">
                      <UserCheck className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{entrega.NombRecib}</span>
                    </div>
                    <div className="text-xs text-slate-500 pl-6">
                      C.I. {entrega.CedRecib}
                    </div>
                  </td>

                  {/* Transportista */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2 font-medium text-slate-700">
                      <Truck className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{entrega.NombTransporte}</span>
                    </div>
                    <div className="text-xs text-slate-500 pl-6">
                      C.I. {entrega.CedTransporte}
                    </div>
                  </td>

                  {/* Entregado por */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-800">
                      {usuario
                        ? `${usuario.NombUsuario} ${usuario.ApeUsuario}`
                        : entrega.CedUsuario}
                    </div>
                    <div className="text-xs text-slate-400">
                      C.I. {entrega.CedUsuario}
                    </div>
                  </td>

                  {/* Acciones CRUD */}
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectEntrega(entrega)}
                        title="Ver comprobante"
                        className="p-2 rounded-xl text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditEntrega(entrega)}
                        title="Editar entrega"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntrega(entrega.CodEntregas)}
                        title="Eliminar entrega"
                        className="p-2 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
