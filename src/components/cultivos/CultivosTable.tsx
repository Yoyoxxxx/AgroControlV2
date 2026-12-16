import { Sprout, Calendar, Pencil, Trash2, Layers } from 'lucide-react';
import {
  parseCantidadInventario,
  type TbInventario,
  type TbLote,
  type TbProducto,
} from '../../types/agro';

interface CultivosTableProps {
  cultivos: TbProducto[];
  lotes: TbLote[];
  inventario: TbInventario[];
  onEditCultivo: (producto: TbProducto) => void;
  onDeleteCultivo: (codProd: string) => void;
}

export function CultivosTable({
  cultivos,
  lotes,
  inventario,
  onEditCultivo,
  onDeleteCultivo,
}: CultivosTableProps) {
  const getStatsProducto = (codProd: string) => {
    const lotesDelProd = lotes.filter((l) => l.CodProd === codProd);
    const codLotes = new Set(lotesDelProd.map((l) => l.CodLot));
    const stockTotal = inventario
      .filter((i) => codLotes.has(i.CodLot))
      .reduce((acc, i) => acc + parseCantidadInventario(i.CantPro), 0);

    return { cantidadLotes: lotesDelProd.length, stockTotal };
  };

  if (cultivos.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Sprout className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          No se encontraron productos
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Agrega un nuevo producto o intenta con otro término de búsqueda.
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
              <th className="py-3.5 px-5">Tipo de Medida</th>
              <th className="py-3.5 px-5">Lotes Asociados</th>
              <th className="py-3.5 px-5">Stock en Inventario</th>
              <th className="py-3.5 px-5">Fecha de Registro</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {cultivos.map((prod) => {
              const { cantidadLotes, stockTotal } = getStatsProducto(
                prod.CodProd
              );
              const stockBajo = stockTotal <= 25;

              return (
                <tr
                  key={prod.CodProd}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                    {prod.CodProd.length > 20
                      ? `#${prod.CodProd.slice(0, 8)}`
                      : prod.CodProd}
                  </td>
                  <td className="py-4 px-5 font-semibold text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <span>{prod.NomProd}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-slate-600 font-medium whitespace-nowrap">
                    {prod.TipMed}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                      <Layers className="w-3.5 h-3.5 text-slate-500" />
                      <span>{cantidadLotes}</span>
                    </span>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                        stockBajo
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {stockTotal.toFixed(2)} {prod.TipMed}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {prod.FecReg
                          ? new Date(prod.FecReg).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditCultivo(prod)}
                        title="Editar producto"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCultivo(prod.CodProd)}
                        title="Eliminar producto"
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
