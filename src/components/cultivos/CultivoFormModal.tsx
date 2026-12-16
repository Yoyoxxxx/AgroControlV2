import { type FormEvent, useState } from 'react';
import { X, Sprout } from 'lucide-react';
import {
  fromDateTimeLocalToIso,
  toDateTimeLocalValue,
} from '../../lib/dateUtils';
import type { NuevoProductoInput, TbProducto } from '../../types/agro';

interface CultivoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (nuevoProducto: NuevoProductoInput) => Promise<void> | void;
  initialData?: TbProducto | null;
}

const MEDIDAS_COMUNES = [
  'kg',
  'Ton',
  'Sacos',
  'Cajas',
  'Quintales',
  'Litros',
  'Unidades',
];

export function CultivoFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: CultivoFormModalProps) {
  const [CodProd, setCodProd] = useState(initialData?.CodProd ?? '');
  const [NomProd, setNomProd] = useState(initialData?.NomProd ?? '');
  const [TipMed, setTipMed] = useState(initialData?.TipMed ?? 'kg');
  const [FecReg, setFecReg] = useState(() =>
    toDateTimeLocalValue(initialData?.FecReg)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setCodProd('');
    setNomProd('');
    setTipMed('kg');
    setFecReg(toDateTimeLocalValue());
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await onSave({
        CodProd: CodProd.trim(),
        NomProd: NomProd.trim(),
        TipMed,
        FecReg: fromDateTimeLocalToIso(FecReg),
      });
      resetForm();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar el producto.'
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
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {initialData ? 'Editar Producto' : 'Agregar Nuevo Producto'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Catálogo de rubros agrícolas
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
              htmlFor="CodProd"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Código del Producto
            </label>
            <input
              id="CodProd"
              type="text"
              required
              disabled={Boolean(initialData)}
              value={CodProd}
              onChange={(e) => setCodProd(e.target.value)}
              placeholder="Ej. PROD-001"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 disabled:opacity-60 font-mono text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="NomProd"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nombre del Producto
            </label>
            <input
              id="NomProd"
              type="text"
              required
              value={NomProd}
              onChange={(e) => setNomProd(e.target.value)}
              placeholder="Ej. Maíz Amarillo Híbrido"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="TipMed"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Unidad de Medida
              </label>
              <select
                id="TipMed"
                value={TipMed}
                onChange={(e) => setTipMed(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {MEDIDAS_COMUNES.map((med) => (
                  <option key={med} value={med}>
                    {med}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="FecRegProd"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Fecha de Registro
              </label>
              <input
                id="FecRegProd"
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
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : initialData
                ? 'Actualizar Producto'
                : 'Guardar Producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
