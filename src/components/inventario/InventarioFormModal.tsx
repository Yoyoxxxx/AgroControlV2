import { type FormEvent, useState } from 'react';
import { X, Warehouse } from 'lucide-react';
import {
  fromDateTimeLocalToIso,
  toDateTimeLocalValue,
} from '../../lib/dateUtils';
import {
  formatCodigo,
  type NuevoInventarioInput,
  type TbInventario,
  type TbLote,
  type TbProducto,
  type TbUsuarios,
} from '../../types/agro';

interface InventarioFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (input: NuevoInventarioInput) => Promise<void> | void;
  lotes: TbLote[];
  productos: TbProducto[];
  usuarios: TbUsuarios[];
  cedulaUsuarioActual: string;
  initialData?: TbInventario | null;
}

export function InventarioFormModal({
  isOpen,
  onClose,
  onSave,
  lotes,
  productos,
  usuarios,
  cedulaUsuarioActual,
  initialData,
}: InventarioFormModalProps) {
  const [CodInv, setCodInv] = useState(initialData?.CodInv ?? '');
  const [CodLot, setCodLot] = useState(
    initialData?.CodLot ?? lotes[0]?.CodLot ?? ''
  );
  const [CedUsuario, setCedUsuario] = useState(
    initialData?.CedUsuario ?? cedulaUsuarioActual
  );
  const [CantPro, setCantPro] = useState(initialData?.CantPro ?? '');
  const [FecReg, setFecReg] = useState(() =>
    toDateTimeLocalValue(initialData?.FecReg)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const activeCodLot =
    CodLot || initialData?.CodLot || lotes[0]?.CodLot || '';
  const activeCedUsuario =
    CedUsuario ||
    initialData?.CedUsuario ||
    usuarios[0]?.CedUsuario ||
    cedulaUsuarioActual;

  const loteSeleccionado = lotes.find((l) => l.CodLot === activeCodLot);
  const productoLote = productos.find(
    (p) => p.CodProd === loteSeleccionado?.CodProd
  );

  const resetForm = () => {
    setCodInv('');
    setCodLot(lotes[0]?.CodLot ?? '');
    setCedUsuario(cedulaUsuarioActual);
    setCantPro('');
    setFecReg(toDateTimeLocalValue());
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeCodLot) return;

    setSaving(true);
    setFormError(null);
    try {
      await onSave({
        CodInv: CodInv.trim(),
        CodLot: activeCodLot,
        CedUsuario: activeCedUsuario,
        CantPro: String(Number(CantPro)),
        FecReg: fromDateTimeLocalToIso(FecReg),
      });
      resetForm();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar el inventario.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-emerald-950 to-teal-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {initialData
                  ? 'Editar Registro de Inventario'
                  : 'Registrar Stock en Inventario'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Asigna existencias disponibles a un lote
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
            >
              {formError}
            </div>
          )}
          <div>
            <label
              htmlFor="CodInvField"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Código de Inventario
            </label>
            <input
              id="CodInvField"
              type="text"
              required
              disabled={Boolean(initialData)}
              value={CodInv}
              onChange={(e) => setCodInv(e.target.value)}
              placeholder="Ej. INV-001"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 disabled:opacity-60 font-mono text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="CodLotInv"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Lote de Producción
            </label>
            <select
              id="CodLotInv"
              required
              value={activeCodLot}
              onChange={(e) => setCodLot(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {lotes.length === 0 && (
                <option value="">Primero registra un lote</option>
              )}
              {lotes.map((l) => {
                const prod = productos.find((p) => p.CodProd === l.CodProd);
                return (
                  <option key={l.CodLot} value={l.CodLot}>
                    {l.NomProd || prod?.NomProd || 'Lote'} — {formatCodigo(l.CodLot, 6)} (Tam. {l.LotTam} {prod?.TipMed ?? ''})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label
              htmlFor="CedUsuarioInv"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Personal Responsable
            </label>
            <select
              id="CedUsuarioInv"
              required
              value={activeCedUsuario}
              onChange={(e) => setCedUsuario(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {usuarios.map((u) => (
                <option key={u.CedUsuario} value={u.CedUsuario}>
                  {u.NomUsu} {u.ApeUsu} — C.I. {u.CedUsuario}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="CantProInv"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Cantidad Disponible{' '}
                {productoLote && (
                  <span className="text-emerald-600 font-medium">
                    ({productoLote.TipMed})
                  </span>
                )}
              </label>
              <input
                id="CantProInv"
                type="number"
                step="0.01"
                min="0"
                required
                value={CantPro}
                onChange={(e) => setCantPro(e.target.value)}
                placeholder="Ej. 500.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="FecRegInv"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Fecha de Registro
              </label>
              <input
                id="FecRegInv"
                type="datetime-local"
                required
                value={FecReg}
                onChange={(e) => setFecReg(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || lotes.length === 0}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : initialData
                ? 'Actualizar Stock'
                : 'Guardar Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
