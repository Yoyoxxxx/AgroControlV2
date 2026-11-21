import { type FormEvent, useState } from 'react';
import { X, Sprout } from 'lucide-react';
import type {
  NuevoProductoInput,
  TabProducto,
  TabUsuario,
} from '../../types/agro';

interface CultivoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (nuevoProducto: NuevoProductoInput) => Promise<void> | void;
  usuarios: TabUsuario[];
  cedulaUsuarioActual: string;
  initialData?: TabProducto | null;
}

const MEDIDAS_COMUNES = ['kg', 'Ton', 'Sacos', 'Cajas', 'Quintales', 'Unidades'];

export function CultivoFormModal({
  isOpen,
  onClose,
  onSave,
  usuarios,
  cedulaUsuarioActual,
  initialData,
}: CultivoFormModalProps) {
  const [NombProducto, setNombProducto] = useState(
    initialData?.NombProducto ?? ''
  );
  const [CantProducto, setCantProducto] = useState(
    initialData ? String(initialData.CantProducto) : ''
  );
  const [MedProducto, setMedProducto] = useState(
    initialData?.MedProducto ?? 'kg'
  );
  const [CedUsuario, setCedUsuario] = useState(
    initialData?.CedUsuario ?? cedulaUsuarioActual
  );
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const activeCedUsuario =
    CedUsuario ||
    initialData?.CedUsuario ||
    usuarios[0]?.CedUsuario ||
    cedulaUsuarioActual;

  const resetForm = () => {
    setNombProducto('');
    setCantProducto('');
    setMedProducto('kg');
    setCedUsuario(cedulaUsuarioActual);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        NombProducto: NombProducto.trim(),
        CantProducto: Number(CantProducto),
        MedProducto,
        CedUsuario: activeCedUsuario,
      });
      resetForm();
      onClose();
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
                {initialData ? 'Editar Cultivo' : 'Agregar Nuevo Cultivo'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Registra un producto agrícola en el inventario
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
          <div>
            <label
              htmlFor="NombProducto"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nombre del Producto / Cultivo
            </label>
            <input
              id="NombProducto"
              type="text"
              required
              value={NombProducto}
              onChange={(e) => setNombProducto(e.target.value)}
              placeholder="Ej. Maíz Amarillo Híbrido"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="CantProducto"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Cantidad Disponible
              </label>
              <input
                id="CantProducto"
                type="number"
                step="0.01"
                min="0"
                required
                value={CantProducto}
                onChange={(e) => setCantProducto(e.target.value)}
                placeholder="Ej. 500.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="MedProducto"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Unidad de Medida
              </label>
              <select
                id="MedProducto"
                value={MedProducto}
                onChange={(e) => setMedProducto(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {MEDIDAS_COMUNES.map((med) => (
                  <option key={med} value={med}>
                    {med}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="CedUsuarioProd"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Personal Responsable
            </label>
            <select
              id="CedUsuarioProd"
              value={activeCedUsuario}
              onChange={(e) => setCedUsuario(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {usuarios.map((u) => (
                <option key={u.CedUsuario} value={u.CedUsuario}>
                  {u.NombUsuario} {u.ApeUsuario} — C.I. {u.CedUsuario}
                </option>
              ))}
            </select>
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
                ? 'Actualizar Cultivo'
                : 'Guardar Cultivo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
