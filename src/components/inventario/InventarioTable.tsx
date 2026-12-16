import { Warehouse, Calendar, Pencil, Trash2, Layers } from 'lucide-react';
import {
  formatCodigo,
  parseCantidadInventario,
  type TbInventario,
  type TbLote,
  type TbProducto,
  type TbUsuarios,
} from '../../types/agro';

interface InventarioTableProps {
  inventario: TbInventario[];
  lotes: TbLote[];
  productos: TbProducto[];
  usuarios: TbUsuarios[];
  onEditInventario: (item: TbInventario) => void;
  onDeleteInventario: (codInv: string) => void;
}

export function InventarioTable({
  inventario,
  lotes,
  productos,
  usuarios,
  onEditInventario,
  onDeleteInventario,
}: InventarioTableProps) {
  const getLote = (codLot: string) => lotes.find((l) => l.CodLot === codLot);
  const getProducto = (codProd?: string) =>
    productos.find((p) => p.CodProd === codProd);
  const getUsuario = (ced: string) =>
    usuarios.find((u) => u.CedUsuario === ced);

  if (inventario.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Warehouse className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          Sin registros de inventario
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Agrega existencias para un lote o prueba con otro término de búsqueda.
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
              <th className="py-3.5 px-5">Código Inv.</th>
              <th className="py-3.5 px-5">Lote / Producto</th>
              <th className="py-3.5 px-5">Cantidad Disponible</th>
              <th className="py-3.5 px-5">Responsable</th>
              <th className="py-3.5 px-5">Fecha de Registro</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {inventario.map((inv) => {
              const lote = getLote(inv.CodLot);
              const producto = getProducto(lote?.CodProd);
              const responsable = getUsuario(inv.CedUsuario);
              const cantNum = parseCantidadInventario(inv.CantPro);
              const stockBajo = cantNum <= 25;

              return (
                <tr
                  key={inv.CodInv}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                    {formatCodigo(inv.CodInv)}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {lote?.NomProd || producto?.NomProd || 'Lote'}
                        </p>
                        <p className="text-xs text-slate-400 font-mono">
                          Lote {formatCodigo(inv.CodLot)}
                          {lote ? ` · Tam. ${lote.LotTam}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-baseline gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        stockBajo
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      <span>{cantNum.toFixed(2)}</span>
                      <span className="font-medium opacity-75">
                        {producto?.TipMed ?? 'unid.'}
                      </span>
                    </span>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-800">
                      {responsable
                        ? `${responsable.NomUsu} ${responsable.ApeUsu}`
                        : inv.CedUsuario}
                    </div>
                    <div className="text-xs text-slate-400">
                      C.I. {inv.CedUsuario}
                    </div>
                  </td>
                  <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {inv.FecReg
                          ? new Date(inv.FecReg).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditInventario(inv)}
                        title="Editar inventario"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteInventario(inv.CodInv)}
                        title="Eliminar registro"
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
