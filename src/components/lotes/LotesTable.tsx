import { Layers, Calendar, Pencil, Trash2, Sprout } from 'lucide-react';
import {
  parseCantidadInventario,
  type TbInventario,
  type TbLote,
  type TbProducto,
} from '../../types/agro';

interface LotesTableProps {
  lotes: TbLote[];
  productos: TbProducto[];
  inventario: TbInventario[];
  onEditLote: (lote: TbLote) => void;
  onDeleteLote: (codLot: string) => void;
}

export function LotesTable({
  lotes,
  productos,
  inventario,
  onEditLote,
  onDeleteLote,
}: LotesTableProps) {
  const getProducto = (codProd: string) =>
    productos.find((p) => p.CodProd === codProd);

  const getStockEnLote = (codLot: string) =>
    inventario
      .filter((i) => i.CodLot === codLot)
      .reduce((acc, item) => acc + parseCantidadInventario(item.CantPro), 0);

  if (lotes.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          No se encontraron lotes
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Registra un nuevo lote asociado a un producto del catálogo.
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
              <th className="py-3.5 px-5">Código Lote</th>
              <th className="py-3.5 px-5">Producto Asociado</th>
              <th className="py-3.5 px-5">Tamaño del Lote</th>
              <th className="py-3.5 px-5">Stock en Inventario</th>
              <th className="py-3.5 px-5">Fecha de Registro</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {lotes.map((lote) => {
              const producto = getProducto(lote.CodProd);
              const stockLote = getStockEnLote(lote.CodLot);

              return (
                <tr
                  key={lote.CodLot}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-500 whitespace-nowrap">
                    #{lote.CodLot.slice(0, 8)}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {lote.NomProd || producto?.NomProd || 'Producto'}
                        </p>
                        <p className="text-xs text-slate-400">
                          <span className="font-mono">
                            {lote.CodProd.length > 20
                              ? `#${lote.CodProd.slice(0, 8)}`
                              : lote.CodProd}
                          </span>{' '}
                          · Unidad: {producto?.TipMed ?? '—'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200">
                      {lote.LotTam.toFixed(2)} {producto?.TipMed ?? ''}
                    </span>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {stockLote.toFixed(2)} {producto?.TipMed ?? ''}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {lote.FecReg
                          ? new Date(lote.FecReg).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditLote(lote)}
                        title="Editar lote"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLote(lote.CodLot)}
                        title="Eliminar lote"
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
