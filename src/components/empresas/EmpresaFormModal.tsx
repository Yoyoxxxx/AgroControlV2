import { type FormEvent, useState } from 'react';
import { X, Building2 } from 'lucide-react';
import {
  fromDateTimeLocalToIso,
  toDateTimeLocalValue,
} from '../../lib/dateUtils';
import type {
  EstadoRegistro,
  NuevaEmpresaInput,
  TbEmpresas,
} from '../../types/agro';

interface EmpresaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (empresa: NuevaEmpresaInput) => Promise<void> | void;
  initialData?: TbEmpresas | null;
}

export function EmpresaFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: EmpresaFormModalProps) {
  const [CodDoc, setCodDoc] = useState(initialData?.CodDoc ?? '');
  const [NomEmp, setNomEmp] = useState(initialData?.NomEmp ?? '');
  const [stsEmp, setStsEmp] = useState<EstadoRegistro>(
    initialData?.stsEmp ?? 'A'
  );
  const [FecCrea, setFecCrea] = useState(() =>
    toDateTimeLocalValue(initialData?.FecCrea)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setCodDoc('');
    setNomEmp('');
    setStsEmp('A');
    setFecCrea(toDateTimeLocalValue());
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await onSave({
        CodDoc: CodDoc.trim(),
        NomEmp: NomEmp.trim(),
        stsEmp,
        FecCrea: fromDateTimeLocalToIso(FecCrea),
      });
      resetForm();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar la empresa.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-emerald-950 to-teal-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {initialData ? 'Editar Empresa' : 'Registrar Empresa'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Completa los datos fiscales de la empresa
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="CodDocEmp"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Documento / RIF
              </label>
              <input
                id="CodDocEmp"
                type="text"
                required
                disabled={Boolean(initialData)}
                value={CodDoc}
                onChange={(e) => setCodDoc(e.target.value)}
                placeholder="Ej. J-40512890-1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 disabled:opacity-60 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="stsEmp"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Estado
              </label>
              <select
                id="stsEmp"
                value={stsEmp}
                onChange={(e) => setStsEmp(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="A">Activa</option>
                <option value="I">Inactiva</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="NomEmp"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nombre o Razón Social
            </label>
            <input
              id="NomEmp"
              type="text"
              required
              value={NomEmp}
              onChange={(e) => setNomEmp(e.target.value)}
              placeholder="Ej. Agroindustria Los Llanos C.A."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="FecCreaEmp"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Fecha de Creación
            </label>
            <input
              id="FecCreaEmp"
              type="datetime-local"
              required
              value={FecCrea}
              onChange={(e) => setFecCrea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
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
                ? 'Actualizar Empresa'
                : 'Guardar Empresa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
