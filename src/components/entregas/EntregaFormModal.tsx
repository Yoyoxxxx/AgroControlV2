import { type FormEvent, useState } from 'react';
import { X, Truck, UserCheck, Sprout } from 'lucide-react';
import type {
  NuevaEntregaInput,
  TabEntregas,
  TabProducto,
  TabUsuario,
} from '../../types/agro';

interface EntregaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entrega: NuevaEntregaInput) => Promise<void> | void;
  productos: TabProducto[];
  usuarios: TabUsuario[];
  cedulaUsuarioActual: string;
  initialData?: TabEntregas | null;
}

export function EntregaFormModal({
  isOpen,
  onClose,
  onSave,
  productos,
  usuarios,
  cedulaUsuarioActual,
  initialData,
}: EntregaFormModalProps) {
  const [CedUsuario, setCedUsuario] = useState(
    initialData?.CedUsuario ?? cedulaUsuarioActual
  );
  const [CodProducto, setCodProducto] = useState(
    initialData?.CodProducto ?? productos[0]?.CodProducto ?? ''
  );
  const [CantEntrega, setCantEntrega] = useState(
    initialData ? String(initialData.CantEntrega) : ''
  );
  const [NombTransporte, setNombTransporte] = useState(
    initialData?.NombTransporte ?? ''
  );
  const [CedTransporte, setCedTransporte] = useState(
    initialData?.CedTransporte ?? ''
  );
  const [FechEntrega, setFechEntrega] = useState(() =>
    initialData?.FechEntrega
      ? initialData.FechEntrega.slice(0, 16)
      : new Date().toISOString().slice(0, 16)
  );
  const [NombRecib, setNombRecib] = useState(initialData?.NombRecib ?? '');
  const [CedRecib, setCedRecib] = useState(initialData?.CedRecib ?? '');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const activeCodProducto =
    CodProducto || initialData?.CodProducto || productos[0]?.CodProducto || '';
  const activeCedUsuario =
    CedUsuario ||
    initialData?.CedUsuario ||
    usuarios[0]?.CedUsuario ||
    cedulaUsuarioActual;

  const productoSeleccionado = productos.find(
    (p) => p.CodProducto === activeCodProducto
  );

  const handleSeleccionarPersonalReceptor = (cedula: string) => {
    if (!cedula) return;
    const per = usuarios.find((u) => u.CedUsuario === cedula);
    if (per) {
      setNombRecib(`${per.NombUsuario} ${per.ApeUsuario}`);
      setCedRecib(per.CedUsuario);
    }
  };

  const resetForm = () => {
    setCantEntrega('');
    setNombTransporte('');
    setCedTransporte('');
    setNombRecib('');
    setCedRecib('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeCodProducto) return;

    setSaving(true);
    try {
      const isoFecha = new Date(FechEntrega).toISOString();
      await onSave({
        CedUsuario: activeCedUsuario,
        CodProducto: activeCodProducto,
        CantEntrega: Number(CantEntrega),
        NombTransporte: NombTransporte.trim(),
        CedTransporte: CedTransporte.trim(),
        FechEntrega: isoFecha,
        NombRecib: NombRecib.trim(),
        CedRecib: CedRecib.trim(),
      });
      resetForm();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-xl overflow-hidden">
        {/* Cabecera */}
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-emerald-950 to-teal-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {initialData ? 'Editar Entrega' : 'Registrar Nueva Entrega'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Completa los datos del cultivo, personal receptor y transporte
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
        >
          {/* Bloque 1: Producto y Autorización */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Sprout className="w-4 h-4" />
              <span>Producto y Autorización</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="CodProducto"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Producto / Cultivo
                </label>
                <select
                  id="CodProducto"
                  required
                  value={activeCodProducto}
                  onChange={(e) => setCodProducto(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  {productos.map((prod) => (
                    <option key={prod.CodProducto} value={prod.CodProducto}>
                      {prod.NombProducto} ({prod.CantProducto} {prod.MedProducto} disp.)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="CantEntrega"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Cantidad a Entregar{' '}
                  {productoSeleccionado && (
                    <span className="text-emerald-600 font-medium">
                      ({productoSeleccionado.MedProducto})
                    </span>
                  )}
                </label>
                <input
                  id="CantEntrega"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={
                    !initialData && productoSeleccionado
                      ? productoSeleccionado.CantProducto
                      : undefined
                  }
                  required
                  value={CantEntrega}
                  onChange={(e) => setCantEntrega(e.target.value)}
                  placeholder="Ej. 50.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="CedUsuario"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Responsable que autoriza la entrega
              </label>
              <select
                id="CedUsuario"
                required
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
          </div>

          {/* Bloque 2: Personal Receptor */}
          <div className="space-y-3.5 pt-4 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <UserCheck className="w-4 h-4" />
                <span>Personal que Recibe</span>
              </div>
              <select
                onChange={(e) => handleSeleccionarPersonalReceptor(e.target.value)}
                defaultValue=""
                className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
              >
                <option value="">Seleccionar del directorio de personal...</option>
                {usuarios.map((u) => (
                  <option key={u.CedUsuario} value={u.CedUsuario}>
                    {u.NombUsuario} {u.ApeUsuario} ({u.CedUsuario})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="NombRecib"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nombre de quien recibe
                </label>
                <input
                  id="NombRecib"
                  type="text"
                  required
                  value={NombRecib}
                  onChange={(e) => setNombRecib(e.target.value)}
                  placeholder="Ej. José Colmenares"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="CedRecib"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Cédula de quien recibe
                </label>
                <input
                  id="CedRecib"
                  type="text"
                  required
                  value={CedRecib}
                  onChange={(e) => setCedRecib(e.target.value)}
                  placeholder="Ej. V-25104892"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Bloque 3: Transportista y Fecha/Hora */}
          <div className="space-y-3.5 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Truck className="w-4 h-4" />
              <span>Datos de Transporte y Fecha</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="NombTransporte"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nombre del Transportista
                </label>
                <input
                  id="NombTransporte"
                  type="text"
                  required
                  value={NombTransporte}
                  onChange={(e) => setNombTransporte(e.target.value)}
                  placeholder="Ej. Pedro Rivas"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="CedTransporte"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Cédula del Transportista
                </label>
                <input
                  id="CedTransporte"
                  type="text"
                  required
                  value={CedTransporte}
                  onChange={(e) => setCedTransporte(e.target.value)}
                  placeholder="Ej. V-16320981"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="FechEntrega"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Fecha y Hora de Entrega
              </label>
              <input
                id="FechEntrega"
                type="datetime-local"
                required
                value={FechEntrega}
                onChange={(e) => setFechEntrega(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Botones */}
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
                ? 'Actualizar Entrega'
                : 'Confirmar Entrega'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
