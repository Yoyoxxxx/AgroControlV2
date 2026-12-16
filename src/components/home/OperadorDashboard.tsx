import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Layers,
  PackageCheck,
  Plus,
  Sprout,
  Truck,
  UserCheck,
  Warehouse,
} from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { StatCard } from '../ui/StatCard';
import { EntregaFormModal } from '../entregas/EntregaFormModal';
import { InventarioFormModal } from '../inventario/InventarioFormModal';
import { formatCodigo, parseCantidadInventario } from '../../types/agro';

export function OperadorDashboard() {
  const {
    productos,
    lotes,
    inventario,
    entregas,
    usuarios,
    empresas,
    transportistas,
    usuarioActual,
    registrarEntrega,
    agregarInventario,
  } = useAgroData();

  const [isEntregaModalOpen, setIsEntregaModalOpen] = useState(false);
  const [isInventarioModalOpen, setIsInventarioModalOpen] = useState(false);
  const [hoy] = useState(() => new Date().toISOString().slice(0, 10));

  const misEntregas = entregas.filter(
    (e) =>
      usuarioActual.CedUsuario &&
      e.CedUsuario === usuarioActual.CedUsuario
  );
  const misEntregasHoy = misEntregas.filter((e) =>
    e.FecEntr?.startsWith(hoy)
  ).length;
  const entregasPendientes = entregas.filter((e) => {
    const sts = (e.stsEntre || 'E').toUpperCase();
    return sts === 'P' || sts === 'T';
  }).length;

  const stockDisponible = inventario.filter(
    (inv) => parseCantidadInventario(inv.CantPro) > 0
  );

  const getNombreProducto = (codProd: string) =>
    productos.find((p) => p.CodProd === codProd)?.NomProd ?? 'Producto';

  const getMedidaProducto = (codProd: string) =>
    productos.find((p) => p.CodProd === codProd)?.TipMed ?? '';

  const getNombreEmpresa = (codDoc: string) =>
    empresas.find((e) => e.CodDoc === codDoc)?.NomEmp ?? codDoc;

  const getNombreTransportista = (cedTranspor: string) =>
    transportistas.find((t) => t.CedTranspor === cedTranspor)?.NomTransp ??
    cedTranspor;

  return (
    <div className="space-y-6">
      {/* Banner Operativo de Campo */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-950 via-emerald-900 to-amber-900/90 p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-200 border border-amber-400/30 mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Estación de Operador de Campo</span>
          </span>
          <h2 className="text-2xl font-bold tracking-tight">
            Jornada de {usuarioActual.NomUsu} {usuarioActual.ApeUsu}
          </h2>
          <p className="text-sm text-emerald-100/85 mt-1 max-w-xl">
            {usuarioActual.CedUsuario
              ? `C.I. ${usuarioActual.CedUsuario} · `
              : ''}
            Registra despachos diarios, actualiza existencias en almacén y
            gestiona lotes de producción asignados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsInventarioModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <Warehouse className="w-4 h-4" />
            <span>Registrar Stock</span>
          </button>
          <button
            type="button"
            onClick={() => setIsEntregaModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-300 to-emerald-300 hover:from-amber-200 hover:to-emerald-200 text-emerald-950 text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Registrar Entrega</span>
          </button>
        </div>
      </div>

      {/* KPIs de Jornada del Operador */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Mis Entregas"
          value={String(misEntregas.length)}
          subtitle={`${misEntregasHoy} registradas hoy`}
          icon={<PackageCheck className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          title="En Curso / Pendientes"
          value={String(entregasPendientes)}
          subtitle="Despachos activos por completar"
          icon={<Truck className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          title="Stock Listo"
          value={String(stockDisponible.length)}
          subtitle={`De ${inventario.length} registros en almacén`}
          icon={<Warehouse className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          title="Lotes Activos"
          value={String(lotes.length)}
          subtitle="Disponibles para carga"
          icon={<Layers className="w-5 h-5" />}
          accent="violet"
        />
      </div>

      {/* Espacio de trabajo del operador */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mis Entregas Registradas */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <PackageCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Mis Entregas Recientes
                </h3>
                <p className="text-xs text-slate-400">
                  Despachos registrados bajo tu usuario
                </p>
              </div>
            </div>
            <Link
              to="/entregas"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>Ir a Entregas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {misEntregas.length === 0 ? (
              <div className="px-6 py-10 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  Todavía no has registrado entregas con tu usuario.
                </p>
                <button
                  type="button"
                  onClick={() => setIsEntregaModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Registrar tu primera entrega</span>
                </button>
              </div>
            ) : (
              misEntregas.slice(0, 5).map((entrega) => (
                <div
                  key={entrega.CodEntr}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-emerald-50/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0 mt-0.5">
                      <Sprout className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          {formatCodigo(entrega.CodEntr)}
                        </span>
                        <span className="font-bold text-slate-900">
                          {getNombreProducto(entrega.CodProd)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          {entrega.CantEntr.toFixed(2)}{' '}
                          {getMedidaProducto(entrega.CodProd)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Empresa:{' '}
                        <span className="font-semibold text-slate-700">
                          {getNombreEmpresa(entrega.CodDoc)}
                        </span>{' '}
                        · Transporte:{' '}
                        <span className="font-medium text-slate-700">
                          {getNombreTransportista(entrega.CedTranspor)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 shrink-0">
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>
                      {entrega.FecEntr || '—'}
                      {entrega.HoraEntr
                        ? ` · ${entrega.HoraEntr.slice(0, 5)}`
                        : ''}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Existencias Disponibles para Despacho */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Stock Disponible
              </h3>
              <p className="text-xs text-slate-400">Listo para despachar</p>
            </div>
            <Link
              to="/inventario"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>Inventario</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {stockDisponible.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-400">
                No hay stock disponible actualmente.
              </div>
            ) : (
              stockDisponible.slice(0, 6).map((inv) => {
                const lote = lotes.find((l) => l.CodLot === inv.CodLot);
                const prod = productos.find(
                  (p) => p.CodProd === lote?.CodProd
                );
                const cant = parseCantidadInventario(inv.CantPro);

                return (
                  <div
                    key={inv.CodInv}
                    className="px-6 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">
                        {lote?.NomProd || prod?.NomProd || 'Lote'}
                      </p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {formatCodigo(inv.CodInv)} · Lote{' '}
                        {formatCodigo(inv.CodLot)}
                      </p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 shrink-0">
                      {cant.toFixed(2)} {prod?.TipMed ?? ''}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <EntregaFormModal
        isOpen={isEntregaModalOpen}
        onClose={() => setIsEntregaModalOpen(false)}
        onSave={registrarEntrega}
        productos={productos}
        lotes={lotes}
        inventario={inventario}
        usuarios={usuarios}
        empresas={empresas}
        transportistas={transportistas}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
      />

      <InventarioFormModal
        isOpen={isInventarioModalOpen}
        onClose={() => setIsInventarioModalOpen(false)}
        onSave={agregarInventario}
        lotes={lotes}
        productos={productos}
        usuarios={usuarios}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
      />
    </div>
  );
}
