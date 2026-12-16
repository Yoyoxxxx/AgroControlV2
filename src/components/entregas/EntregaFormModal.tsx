import { type FormEvent, useState } from 'react';
import { X, Truck, Building2, Sprout, CalendarClock, Plus } from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { getRolConfig } from '../../lib/roles';
import { EmpresaFormModal } from '../empresas/EmpresaFormModal';
import { TransportistaFormModal } from '../transportistas/TransportistaFormModal';
import {
  fromDateTimeLocalToIso,
  toDateTimeLocalValue,
} from '../../lib/dateUtils';
import {
  formatCodigo,
  parseCantidadInventario,
  type EstadoEntrega,
  type NuevaEmpresaInput,
  type NuevaEntregaInput,
  type NuevoTransportistaInput,
  type TbEmpresas,
  type TbEntregas,
  type TbInventario,
  type TbLote,
  type TbProducto,
  type TbTransportistas,
  type TbUsuarios,
} from '../../types/agro';

interface EntregaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entrega: NuevaEntregaInput) => Promise<void> | void;
  productos: TbProducto[];
  lotes: TbLote[];
  inventario: TbInventario[];
  usuarios: TbUsuarios[];
  empresas: TbEmpresas[];
  transportistas: TbTransportistas[];
  cedulaUsuarioActual: string;
  initialData?: TbEntregas | null;
}

export function EntregaFormModal({
  isOpen,
  onClose,
  onSave,
  productos,
  lotes,
  inventario,
  usuarios,
  empresas,
  transportistas,
  cedulaUsuarioActual,
  initialData,
}: EntregaFormModalProps) {
  const defaultInv = initialData?.CodInv ?? inventario[0]?.CodInv ?? '';
  const defaultLote = lotes.find(
    (l) => l.CodLot === inventario.find((i) => i.CodInv === defaultInv)?.CodLot
  );

  const [CodEntr, setCodEntr] = useState(initialData?.CodEntr ?? '');
  const [CedUsuario, setCedUsuario] = useState(
    initialData?.CedUsuario ?? cedulaUsuarioActual
  );
  const [CodInv, setCodInv] = useState(defaultInv);
  const [CodProd, setCodProd] = useState(
    initialData?.CodProd ?? defaultLote?.CodProd ?? productos[0]?.CodProd ?? ''
  );
  const [CodDoc, setCodDoc] = useState(
    initialData?.CodDoc ?? empresas[0]?.CodDoc ?? ''
  );
  const [CedTranspor, setCedTranspor] = useState(
    initialData?.CedTranspor ?? transportistas[0]?.CedTranspor ?? ''
  );
  const [CantEntr, setCantEntr] = useState(
    initialData ? String(initialData.CantEntr) : ''
  );
  const [FecEntr, setFecEntr] = useState(
    () => initialData?.FecEntr ?? new Date().toISOString().slice(0, 10)
  );
  const [HoraEntr, setHoraEntr] = useState(() => {
    if (initialData?.HoraEntr) return initialData.HoraEntr.slice(0, 5);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  });
  const [stsEntre, setStsEntre] = useState<EstadoEntrega>(
    initialData?.stsEntre ?? 'E'
  );
  const [FecCrea, setFecCrea] = useState(() =>
    toDateTimeLocalValue(initialData?.FecCrea)
  );
  const { agregarEmpresa, agregarTransportista, usuarioActual } = useAgroData();
  const rolConfig = getRolConfig(usuarioActual.TipUsu);
  const [isEmpresaModalOpen, setIsEmpresaModalOpen] = useState(false);
  const [isTransportistaModalOpen, setIsTransportistaModalOpen] =
    useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleCrearEmpresa = async (input: NuevaEmpresaInput) => {
    await agregarEmpresa(input);
    setCodDoc(input.CodDoc);
  };

  const handleCrearTransportista = async (input: NuevoTransportistaInput) => {
    await agregarTransportista(input);
    setCedTranspor(input.CedTranspor);
  };

  const activeCodInv =
    CodInv || initialData?.CodInv || inventario[0]?.CodInv || '';
  const invSeleccionado = inventario.find((i) => i.CodInv === activeCodInv);
  const loteDeInv = lotes.find((l) => l.CodLot === invSeleccionado?.CodLot);

  const activeCodProd =
    CodProd ||
    initialData?.CodProd ||
    loteDeInv?.CodProd ||
    productos[0]?.CodProd ||
    '';
  const activeCedUsuario =
    CedUsuario ||
    initialData?.CedUsuario ||
    usuarios[0]?.CedUsuario ||
    cedulaUsuarioActual;
  const activeCodDoc =
    CodDoc || initialData?.CodDoc || empresas[0]?.CodDoc || '';
  const activeCedTranspor =
    CedTranspor ||
    initialData?.CedTranspor ||
    transportistas[0]?.CedTranspor ||
    '';

  const productoSeleccionado = productos.find(
    (p) => p.CodProd === activeCodProd
  );
  const stockDisponibleInv = invSeleccionado
    ? parseCantidadInventario(invSeleccionado.CantPro)
    : undefined;

  const handleInventarioChange = (newCodInv: string) => {
    setCodInv(newCodInv);
    const inv = inventario.find((i) => i.CodInv === newCodInv);
    const lote = lotes.find((l) => l.CodLot === inv?.CodLot);
    if (lote?.CodProd) {
      setCodProd(lote.CodProd);
    }
  };

  const handleProductoChange = (newCodProd: string) => {
    setCodProd(newCodProd);
    const invCoincidente = inventario.find((i) => {
      const lote = lotes.find((l) => l.CodLot === i.CodLot);
      return lote?.CodProd === newCodProd;
    });
    if (invCoincidente) {
      setCodInv(invCoincidente.CodInv);
    }
  };

  const faltanCatalogos =
    productos.length === 0 ||
    inventario.length === 0 ||
    empresas.length === 0 ||
    transportistas.length === 0;

  const resetForm = () => {
    setCodEntr('');
    setCantEntr('');
    setStsEntre('E');
    setFecCrea(toDateTimeLocalValue());
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !activeCodProd ||
      !activeCodInv ||
      !activeCodDoc ||
      !activeCedTranspor
    ) {
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const horaNormalizada =
        HoraEntr.length === 5 ? `${HoraEntr}:00` : HoraEntr;
      await onSave({
        CodEntr: CodEntr.trim(),
        CedUsuario: activeCedUsuario,
        CedTranspor: activeCedTranspor,
        CodProd: activeCodProd,
        CodDoc: activeCodDoc,
        CodInv: activeCodInv,
        CantEntr: Number(CantEntr),
        FecEntr,
        HoraEntr: horaNormalizada,
        stsEntre,
        FecCrea: fromDateTimeLocalToIso(FecCrea),
      });
      resetForm();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar la entrega.'
      );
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
                Completa los datos del despacho y su programación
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
          className="p-6 space-y-5 max-h-[82vh] overflow-y-auto"
        >
          {faltanCatalogos && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              Para registrar una entrega asegúrate de tener al menos un registro en{' '}
              <strong>Productos</strong>, <strong>Lotes</strong>,{' '}
              <strong>Inventario</strong>, <strong>Empresas</strong> y{' '}
              <strong>Transportistas</strong>.
            </div>
          )}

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
              htmlFor="CodEntrField"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Código de Entrega
            </label>
            <input
              id="CodEntrField"
              type="text"
              required
              disabled={Boolean(initialData)}
              value={CodEntr}
              onChange={(e) => setCodEntr(e.target.value)}
              placeholder="Ej. ENT-001"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 disabled:opacity-60 font-mono text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Bloque 1: Inventario y Producto */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Sprout className="w-4 h-4" />
              <span>Inventario y Producto</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="CodInvEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Registro de Inventario
                </label>
                <select
                  id="CodInvEntr"
                  required
                  value={activeCodInv}
                  onChange={(e) => handleInventarioChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  {inventario.length === 0 && (
                    <option value="">Sin inventario disponible</option>
                  )}
                  {inventario.map((inv) => {
                    const lote = lotes.find((l) => l.CodLot === inv.CodLot);
                    const prod = productos.find(
                      (p) => p.CodProd === lote?.CodProd
                    );
                    const cant = parseCantidadInventario(inv.CantPro);
                    return (
                      <option key={inv.CodInv} value={inv.CodInv}>
                        {formatCodigo(inv.CodInv, 6)} · {lote?.NomProd ?? prod?.NomProd ?? 'Lote'} ({cant} {prod?.TipMed ?? ''})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label
                  htmlFor="CodProdEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Producto / Cultivo
                </label>
                <select
                  id="CodProdEntr"
                  required
                  value={activeCodProd}
                  onChange={(e) => handleProductoChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  {productos.length === 0 && (
                    <option value="">Sin productos registrados</option>
                  )}
                  {productos.map((prod) => (
                    <option key={prod.CodProd} value={prod.CodProd}>
                      {prod.NomProd} ({prod.TipMed})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="CantEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Cantidad a Entregar{' '}
                  {productoSeleccionado && (
                    <span className="text-emerald-600 font-medium">
                      ({productoSeleccionado.TipMed})
                    </span>
                  )}
                </label>
                <input
                  id="CantEntr"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={
                    !initialData && stockDisponibleInv !== undefined
                      ? stockDisponibleInv
                      : undefined
                  }
                  required
                  value={CantEntr}
                  onChange={(e) => setCantEntr(e.target.value)}
                  placeholder="Ej. 50.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                {stockDisponibleInv !== undefined && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Disponible en inventario seleccionado:{' '}
                    <span className="font-semibold text-emerald-700">
                      {stockDisponibleInv.toFixed(2)}{' '}
                      {productoSeleccionado?.TipMed ?? ''}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="CedUsuarioEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Responsable que Autoriza
                </label>
                <select
                  id="CedUsuarioEntr"
                  required
                  value={activeCedUsuario}
                  onChange={(e) => setCedUsuario(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  {usuarios.map((u) => (
                    <option key={u.CedUsuario} value={u.CedUsuario}>
                      {u.NomUsu} {u.ApeUsu} — {u.CedUsuario}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Bloque 2: Empresa y Transportista */}
          <div className="space-y-3.5 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Building2 className="w-4 h-4" />
              <span>Empresa Destino y Transportista</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="CodDocEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Empresa Receptora
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="CodDocEntr"
                    required
                    value={activeCodDoc}
                    onChange={(e) => setCodDoc(e.target.value)}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    {empresas.length === 0 && (
                      <option value="">Sin empresas registradas</option>
                    )}
                    {empresas.map((emp) => (
                      <option key={emp.CodDoc} value={emp.CodDoc}>
                        {emp.NomEmp} ({emp.CodDoc})
                      </option>
                    ))}
                  </select>
                  {rolConfig.puedeGestionarEmpresas && (
                    <button
                      type="button"
                      onClick={() => setIsEmpresaModalOpen(true)}
                      title="Registrar nueva empresa"
                      aria-label="Registrar nueva empresa"
                      className={`shrink-0 inline-flex items-center justify-center gap-1 h-[42px] px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        empresas.length === 0
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      {empresas.length === 0 && <span>Nueva</span>}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="CedTransporEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Transportista
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="CedTransporEntr"
                    required
                    value={activeCedTranspor}
                    onChange={(e) => setCedTranspor(e.target.value)}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    {transportistas.length === 0 && (
                      <option value="">Sin transportistas registrados</option>
                    )}
                    {transportistas.map((t) => (
                      <option key={t.CedTranspor} value={t.CedTranspor}>
                        {t.NomTransp} ({t.CedTranspor})
                      </option>
                    ))}
                  </select>
                  {rolConfig.puedeGestionarTransportistas && (
                    <button
                      type="button"
                      onClick={() => setIsTransportistaModalOpen(true)}
                      title="Registrar nuevo transportista"
                      aria-label="Registrar nuevo transportista"
                      className={`shrink-0 inline-flex items-center justify-center gap-1 h-[42px] px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        transportistas.length === 0
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      {transportistas.length === 0 && <span>Nuevo</span>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bloque 3: Fecha, Hora, Estado y Fecha Creación */}
          <div className="space-y-3.5 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <CalendarClock className="w-4 h-4" />
              <span>Fecha, Hora, Estado y Creación</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="FecEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Fecha de Entrega
                </label>
                <input
                  id="FecEntr"
                  type="date"
                  required
                  value={FecEntr}
                  onChange={(e) => setFecEntr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="HoraEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Hora de Entrega
                </label>
                <input
                  id="HoraEntr"
                  type="time"
                  required
                  value={HoraEntr}
                  onChange={(e) => setHoraEntr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="stsEntre"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Estado
                </label>
                <select
                  id="stsEntre"
                  value={stsEntre}
                  onChange={(e) => setStsEntre(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="P">Pendiente</option>
                  <option value="T">En Tránsito</option>
                  <option value="E">Entregada</option>
                  <option value="C">Cancelada</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="FecCreaEntr"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Fecha de Creación
                </label>
                <input
                  id="FecCreaEntr"
                  type="datetime-local"
                  required
                  value={FecCrea}
                  onChange={(e) => setFecCrea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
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
              disabled={saving || faltanCatalogos}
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

      <EmpresaFormModal
        isOpen={isEmpresaModalOpen}
        onClose={() => setIsEmpresaModalOpen(false)}
        onSave={handleCrearEmpresa}
      />

      <TransportistaFormModal
        isOpen={isTransportistaModalOpen}
        onClose={() => setIsTransportistaModalOpen(false)}
        onSave={handleCrearTransportista}
      />
    </div>
  );
}
