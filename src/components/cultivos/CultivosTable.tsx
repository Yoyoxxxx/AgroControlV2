import { Sprout, Calendar, Pencil, Trash2 } from 'lucide-react';
import type { TabProducto, TabUsuario } from '../../types/agro';

interface CultivosTableProps {
  cultivos: TabProducto[];
  usuarios: TabUsuario[];
  onEditCultivo: (producto: TabProducto) => void;
  onDeleteCultivo: (codProducto: string) => void;
}

export function CultivosTable({
  cultivos,
  usuarios,
  onEditCultivo,
  onDeleteCultivo,
}: CultivosTableProps) {
  const getUsuario = (cedula: string) =>
    usuarios.find((u) => u.CedUsuario === cedula);

  if (cultivos.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Sprout className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          No se encontraron cultivos
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Agrega un nuevo cultivo o intenta con otro término de búsqueda.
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
              <th className="py-3.5 px-5">Código</th>
              <th className="py-3.5 px-5">Producto / Cultivo</th>
              <th className="py-3.5 px-5">Cantidad Disponible</th>
              <th className="py-3.5 px-5">Unidad de Medida</th>
              <th className="py-3.5 px-5">Responsable</th>
              <th className="py-3.5 px-5">Fecha de Registro</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {cultivos.map((prod) => {
              const responsable = getUsuario(prod.CedUsuario);
              const stockBajo = prod.CantProducto <= 25;

              return (
                <tr
                  key={prod.CodProducto}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-500 whitespace-nowrap">
                    #{prod.CodProducto.slice(0, 8)}
                  </td>
                  <td className="py-4 px-5 font-semibold text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <span>{prod.NombProducto}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                        stockBajo
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {prod.CantProducto.toFixed(2)}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-slate-600 font-medium">
                    {prod.MedProducto}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-800">
                      {responsable
                        ? `${responsable.NombUsuario} ${responsable.ApeUsuario}`
                        : prod.CedUsuario}
                    </div>
                    <div className="text-xs text-slate-400">
                      C.I. {prod.CedUsuario}
                    </div>
                  </td>
                  <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {prod.FechReg
                          ? new Date(prod.FechReg).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditCultivo(prod)}
                        title="Editar cultivo"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCultivo(prod.CodProducto)}
                        title="Eliminar cultivo"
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
