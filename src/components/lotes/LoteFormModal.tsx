import { type FormEvent, useState } from 'react';
import { X, Layers } from 'lucide-react';
import {
  fromDateTimeLocalToIso,
  toDateTimeLocalValue,
} from '../../lib/dateUtils';
import type { NuevoLoteInput, TbLote, TbProducto } from '../../types/agro';

interface LoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (lote: NuevoLoteInput) => Promise<void> | void;
  productos: TbProducto[];
  initialData?: TbLote | null;
}

export function LoteFormModal({
  isOpen,
  onClose,
  onSave,
  productos,
  initialData,
}: LoteFormModalProps) {
  const defaultCodProd = initialData?.CodProd ?? productos[0]?.CodProd ?? '';
  const defaultProducto = productos.find((p) => p.CodProd === defaultCodProd);

  const [CodLot, setCodLot] = useState(initialData?.CodLot ?? '');
  const [CodProd, setCodProd] = useState(defaultCodProd);
  const [NomProd, setNomProd] = useState(
    initialData?.NomProd ?? defaultProducto?.NomProd ?? ''
  );
  const [LotTam, setLotTam] = useState(
    initialData ? String(initialData.LotTam) : ''
  );
  const [FecReg, setFecReg] = useState(() =>
    toDateTimeLocalValue(initialData?.FecReg)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const activeCodProd =
    CodProd || initialData?.CodProd || productos[0]?.CodProd || '';
  const productoSeleccionado = productos.find(
    (p) => p.CodProd === activeCodProd
  );
  const activeNomProd = NomProd || productoSeleccionado?.NomProd || '';

  const handleProductoChange = (newCodProd: string) => {
    setCodProd(newCodProd);
    const prod = productos.find((p) => p.CodProd === newCodProd);
    if (prod) {
      setNomProd(prod.NomProd);
    }
  };

  const resetForm = () => {
    const first = productos[0];
    setCodLot('');
    setCodProd(first?.CodProd ?? '');
    setNomProd(first?.NomProd ?? '');
    setLotTam('');
    setFecReg(toDateTimeLocalValue());
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeCodProd) return;

    setSaving(true);
    setFormError(null);
    try {
      await onSave({
        CodLot: CodLot.trim(),
        CodProd: activeCodProd,
        NomProd: activeNomProd.trim(),
        LotTam: Number(LotTam),
        FecReg: fromDateTimeLocalToIso(FecReg),
      });
      resetForm();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar el lote.'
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
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {initialData ? 'Editar Lote' : 'Registrar Nuevo Lote'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Registra un lote de producción agrícola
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
              htmlFor="CodLotField"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Código de Lote
            </label>
            <input
              id="CodLotField"
              type="text"
              required
              disabled={Boolean(initialData)}
              value={CodLot}
              onChange={(e) => setCodLot(e.target.value)}
              placeholder="Ej. LOT-001"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 disabled:opacity-60 font-mono text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="CodProdLote"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Producto / Cultivo
            </label>
            <select
              id="CodProdLote"
              required
              value={activeCodProd}
              onChange={(e) => handleProductoChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {productos.length === 0 && (
                <option value="">Primero registra un producto</option>
              )}
              {productos.map((prod) => (
                <option key={prod.CodProd} value={prod.CodProd}>
                  {prod.NomProd} ({prod.TipMed})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="NomProdLote"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Etiqueta del Producto en Lote
            </label>
            <input
              id="NomProdLote"
              type="text"
              required
              value={activeNomProd}
              onChange={(e) => setNomProd(e.target.value)}
              placeholder="Ej. Maíz Amarillo - Lote Norte"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="LotTam"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tamaño del Lote{' '}
                {productoSeleccionado && (
                  <span className="text-emerald-600 font-medium">
                    ({productoSeleccionado.TipMed})
                  </span>
                )}
              </label>
              <input
                id="LotTam"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={LotTam}
                onChange={(e) => setLotTam(e.target.value)}
                placeholder="Ej. 1000.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="FecRegLote"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Fecha de Registro
              </label>
              <input
                id="FecRegLote"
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
              disabled={saving || productos.length === 0}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : initialData
                ? 'Actualizar Lote'
                : 'Guardar Lote'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
