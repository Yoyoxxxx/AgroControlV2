import {
  Eye,
  Pencil,
  Trash2,
  Truck,
  Building2,
  PackageCheck,
  Sprout,
  CalendarClock,
} from 'lucide-react';
import {
  formatCodigo,
  type TbEmpresas,
  type TbEntregas,
  type TbProducto,
  type TbTransportistas,
  type TbUsuarios,
} from '../../types/agro';

interface EntregasTableProps {
  entregas: TbEntregas[];
  productos: TbProducto[];
  usuarios: TbUsuarios[];
  empresas: TbEmpresas[];
  transportistas: TbTransportistas[];
  onSelectEntrega: (entrega: TbEntregas) => void;
  onEditEntrega: (entrega: TbEntregas) => void;
  onDeleteEntrega: (codEntr: string) => void;
}

const estadoBadgeMap: Record<string, { label: string; style: string }> = {
  E: {
    label: 'Entregada',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  P: {
    label: 'Pendiente',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  T: {
    label: 'En Tránsito',
    style: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  C: {
    label: 'Cancelada',
    style: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function EntregasTable({
  entregas,
  productos,
  usuarios,
  empresas,
  transportistas,
  onSelectEntrega,
  onEditEntrega,
  onDeleteEntrega,
}: EntregasTableProps) {
  const getProducto = (codProd: string) =>
    productos.find((p) => p.CodProd === codProd);

  const getUsuario = (cedUsuario: string) =>
    usuarios.find((u) => u.CedUsuario === cedUsuario);

  const getEmpresa = (codDoc: string) =>
    empresas.find((e) => e.CodDoc === codDoc);

  const getTransportista = (cedTranspor: string) =>
    transportistas.find((t) => t.CedTranspor === cedTranspor);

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
              <th className="py-3.5 px-5">Fecha / Hora</th>
              <th className="py-3.5 px-5">Producto / Inv.</th>
              <th className="py-3.5 px-5">Cantidad</th>
              <th className="py-3.5 px-5">Empresa Receptora</th>
              <th className="py-3.5 px-5">Transportista</th>
              <th className="py-3.5 px-5">Responsable</th>
              <th className="py-3.5 px-5">Estado</th>
              <th className="py-3.5 px-5">Creación</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {entregas.map((entrega) => {
              const producto = getProducto(entrega.CodProd);
              const usuario = getUsuario(entrega.CedUsuario);
              const empresa = getEmpresa(entrega.CodDoc);
              const transportista = getTransportista(entrega.CedTranspor);
              const estado = estadoBadgeMap[(entrega.stsEntre || 'E').toUpperCase()] ?? {
                label: entrega.stsEntre || 'Activa',
                style: 'bg-slate-100 text-slate-700 border-slate-200',
              };

              return (
                <tr
                  key={entrega.CodEntr}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  {/* Fecha y Hora */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-2 text-slate-800 font-medium">
                      <CalendarClock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{entrega.FecEntr || '—'}</span>
                    </div>
                    <div className="text-xs text-slate-400 pl-6">
                      {entrega.HoraEntr ? `${entrega.HoraEntr.slice(0, 5)} · ` : ''}
                      {formatCodigo(entrega.CodEntr, 6)}
                    </div>
                  </td>

                  {/* Producto */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {producto ? producto.NomProd : 'Producto'}
                        </p>
                        <p className="text-xs text-slate-400 font-mono">
                          Inv. {formatCodigo(entrega.CodInv, 6)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Cantidad */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="inline-flex items-baseline gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs">
                      {entrega.CantEntr.toFixed(2)}
                      <span className="font-medium text-emerald-600">
                        {producto?.TipMed ?? 'unid.'}
                      </span>
                    </span>
                  </td>

                  {/* Empresa */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2 font-semibold text-slate-800">
                      <Building2 className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{empresa?.NomEmp ?? entrega.CodDoc}</span>
                    </div>
                    <div className="text-xs text-slate-500 pl-6 font-mono">
                      {entrega.CodDoc}
                    </div>
                  </td>

                  {/* Transportista */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2 font-medium text-slate-700">
                      <Truck className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        {transportista?.NomTransp ?? entrega.CedTranspor}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 pl-6">
                      C.I. {entrega.CedTranspor}
                    </div>
                  </td>

                  {/* Responsable */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-800">
                      {usuario
                        ? `${usuario.NomUsu} ${usuario.ApeUsu}`
                        : entrega.CedUsuario}
                    </div>
                    <div className="text-xs text-slate-400">
                      C.I. {entrega.CedUsuario}
                    </div>
                  </td>

                  {/* Estado */}
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${estado.style}`}
                    >
                      {estado.label}
                    </span>
                  </td>

                  {/* Fecha de Creación */}
                  <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                    {entrega.FecCrea
                      ? new Date(entrega.FecCrea).toLocaleDateString()
                      : '—'}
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
                        onClick={() => onDeleteEntrega(entrega.CodEntr)}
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
