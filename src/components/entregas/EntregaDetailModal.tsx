import { X, CheckCircle2 } from 'lucide-react';
import {
  formatCodigo,
  type TbEmpresas,
  type TbEntregas,
  type TbInventario,
  type TbLote,
  type TbProducto,
  type TbTransportistas,
  type TbUsuarios,
} from '../../types/agro';

interface EntregaDetailModalProps {
  entrega: TbEntregas | null;
  onClose: () => void;
  productos: TbProducto[];
  lotes: TbLote[];
  inventario: TbInventario[];
  usuarios: TbUsuarios[];
  empresas: TbEmpresas[];
  transportistas: TbTransportistas[];
}

const estadoTexto: Record<string, string> = {
  E: 'Entregada',
  P: 'Pendiente',
  T: 'En Tránsito',
  C: 'Cancelada',
};

export function EntregaDetailModal({
  entrega,
  onClose,
  productos,
  lotes,
  inventario,
  usuarios,
  empresas,
  transportistas,
}: EntregaDetailModalProps) {
  if (!entrega) return null;

  const producto = productos.find((p) => p.CodProd === entrega.CodProd);
  const inv = inventario.find((i) => i.CodInv === entrega.CodInv);
  const lote = lotes.find((l) => l.CodLot === inv?.CodLot);
  const usuario = usuarios.find((u) => u.CedUsuario === entrega.CedUsuario);
  const empresa = empresas.find((e) => e.CodDoc === entrega.CodDoc);
  const transportista = transportistas.find(
    (t) => t.CedTranspor === entrega.CedTranspor
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-emerald-950 to-teal-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Comprobante Oficial
              </span>
              <h3 className="text-base font-bold">Acta de Entrega</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">N° de Operación:</span>
              <span className="font-mono font-semibold text-slate-800">
                {formatCodigo(entrega.CodEntr, 12)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Fecha y Hora:</span>
              <span className="font-semibold text-slate-800">
                {entrega.FecEntr} · {entrega.HoraEntr?.slice(0, 5) ?? '—'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Estado:</span>
              <span className="font-semibold text-emerald-800">
                {estadoTexto[(entrega.stsEntre || 'E').toUpperCase()] ??
                  entrega.stsEntre}
              </span>
            </div>
            {entrega.FecCrea && (
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Fecha de Emisión:</span>
                <span className="text-slate-600">
                  {new Date(entrega.FecCrea).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-3 divide-y divide-slate-100">
            <div className="pt-2.5 flex justify-between items-center">
              <span className="text-slate-500">Producto / Cultivo</span>
              <span className="font-bold text-slate-900">
                {producto?.NomProd ?? 'Producto'}
              </span>
            </div>

            <div className="pt-2.5 flex justify-between items-center">
              <span className="text-slate-500">Inventario / Lote</span>
              <div className="text-right">
                <p className="font-mono text-xs font-semibold text-slate-800">
                  Inv. {formatCodigo(entrega.CodInv)}
                </p>
                {lote && (
                  <p className="text-xs text-slate-500">
                    Lote {formatCodigo(lote.CodLot)} (Tam. {lote.LotTam})
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2.5 flex justify-between items-center">
              <span className="text-slate-500">Cantidad Entregada</span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                {entrega.CantEntr.toFixed(2)} {producto?.TipMed ?? ''}
              </span>
            </div>

            <div className="pt-2.5 flex justify-between">
              <span className="text-slate-500">Empresa Receptora</span>
              <div className="text-right">
                <p className="font-semibold text-slate-900">
                  {empresa?.NomEmp ?? 'Empresa'}
                </p>
                <p className="text-xs text-slate-500 font-mono">
                  {entrega.CodDoc}
                </p>
              </div>
            </div>

            <div className="pt-2.5 flex justify-between">
              <span className="text-slate-500">Transportista</span>
              <div className="text-right">
                <p className="font-semibold text-slate-900">
                  {transportista?.NomTransp ?? 'Transportista'}
                </p>
                <p className="text-xs text-slate-500">
                  C.I. {entrega.CedTranspor}
                </p>
              </div>
            </div>

            <div className="pt-2.5 flex justify-between">
              <span className="text-slate-500">Autorizado por</span>
              <div className="text-right">
                <p className="font-semibold text-slate-900">
                  {usuario
                    ? `${usuario.NomUsu} ${usuario.ApeUsu}`
                    : 'Usuario'}
                </p>
                <p className="text-xs text-slate-500">
                  C.I. {entrega.CedUsuario}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            Cerrar Comprobante
          </button>
        </div>
      </div>
    </div>
  );
}
