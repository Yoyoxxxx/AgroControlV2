import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Layers,
  Plus,
  Sprout,
  Warehouse,
} from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { StatCard } from '../ui/StatCard';
import { EntregaFormModal } from '../entregas/EntregaFormModal';
import { formatCodigo, parseCantidadInventario } from '../../types/agro';

const estadoBadge: Record<string, { label: string; style: string }> = {
  P: {
    label: 'Pendiente',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  T: {
    label: 'En Tránsito',
    style: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  E: {
    label: 'Entregada',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  C: {
    label: 'Cancelada',
    style: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function SupervisorDashboard() {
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
  } = useAgroData();
  const [isEntregaModalOpen, setIsEntregaModalOpen] = useState(false);
  const [hoy] = useState(() => new Date().toISOString().slice(0, 10));

  const entregasEnSeguimiento = entregas.filter((e) => {
    const sts = (e.stsEntre || 'E').toUpperCase();
    return sts === 'P' || sts === 'T';
  });

  const completadasHoy = entregas.filter(
    (e) =>
      e.FecEntr?.startsWith(hoy) && (e.stsEntre || 'E').toUpperCase() === 'E'
  ).length;

  const inventarioBajo = inventario.filter(
    (inv) => parseCantidadInventario(inv.CantPro) <= 25
  );

  const listaSupervision =
    entregasEnSeguimiento.length > 0
      ? entregasEnSeguimiento.slice(0, 6)
      : entregas.slice(0, 5);

  const listaStockPrioritario = [...inventario]
    .sort(
      (a, b) =>
        parseCantidadInventario(a.CantPro) - parseCantidadInventario(b.CantPro)
    )
    .slice(0, 6);

  const getNombreProducto = (codProd: string) =>
    productos.find((p) => p.CodProd === codProd)?.NomProd ?? 'Producto';

  const getMedidaProducto = (codProd: string) =>
    productos.find((p) => p.CodProd === codProd)?.TipMed ?? '';

  const getNombreEmpresa = (codDoc: string) =>
    empresas.find((e) => e.CodDoc === codDoc)?.NomEmp ?? codDoc;

  return (
    <div className="space-y-6">
      {/* Banner distintivo Supervisor */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-400/20 text-sky-200 border border-sky-400/30 mb-2">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Panel de Supervisión Operativa</span>
          </span>
          <h2 className="text-2xl font-bold tracking-tight">
            Supervisión: {usuarioActual.NomUsu} {usuarioActual.ApeUsu}
          </h2>
          <p className="text-sm text-sky-100/80 mt-1 max-w-xl">
            Monitorea despachos pendientes y en tránsito, controla alertas de
            stock bajo y analiza los reportes mensuales de producción.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/reportes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-sm font-bold shadow-md transition-all"
          >
            <BarChart3 className="w-4 h-4" />
            <span>Reportes Mensuales</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsEntregaModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nueva Entrega</span>
          </button>
        </div>
      </div>

      {/* KPIs de Supervisión y Alertas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Por Supervisar"
          value={String(entregasEnSeguimiento.length)}
          subtitle="Entregas pendientes o en tránsito"
          icon={<Clock className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          title="Alertas Stock Bajo"
          value={String(inventarioBajo.length)}
          subtitle="Registros con ≤ 25 unidades"
          icon={<AlertTriangle className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          title="Completadas Hoy"
          value={String(completadasHoy)}
          subtitle={`De ${entregas.length} entregas totales`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          title="Lotes y Catálogo"
          value={`${lotes.length} / ${productos.length}`}
          subtitle="Lotes activos y productos"
          icon={<Layers className="w-5 h-5" />}
          accent="violet"
        />
      </div>

      {/* Paneles de control de Supervisión */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cola de Entregas en Seguimiento */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <ClipboardCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {entregasEnSeguimiento.length > 0
                    ? 'Entregas Pendientes y En Tránsito'
                    : 'Últimas Entregas Supervisadas'}
                </h3>
                <p className="text-xs text-slate-400">
                  {entregasEnSeguimiento.length > 0
                    ? 'Requieren verificación de recepción o cierre'
                    : 'Todas las entregas actuales están al día'}
                </p>
              </div>
            </div>
            <Link
              to="/entregas"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 bg-sky-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>Gestionar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {listaSupervision.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-400">
                Sin entregas registradas para supervisar.
              </div>
            ) : (
              listaSupervision.map((entrega) => {
                const badge = estadoBadge[
                  (entrega.stsEntre || 'E').toUpperCase()
                ] ?? {
                  label: entrega.stsEntre,
                  style: 'bg-slate-100 text-slate-700 border-slate-200',
                };

                return (
                  <div
                    key={entrega.CodEntr}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-sky-50/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 border border-sky-200/60 flex items-center justify-center shrink-0 mt-0.5">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-500">
                            {formatCodigo(entrega.CodEntr)}
                          </span>
                          <span className="font-bold text-slate-900">
                            {getNombreProducto(entrega.CodProd)}
                          </span>
                          <span className="text-xs font-bold text-emerald-700">
                            {entrega.CantEntr.toFixed(2)}{' '}
                            {getMedidaProducto(entrega.CodProd)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Destino:{' '}
                          <span className="font-semibold text-slate-700">
                            {getNombreEmpresa(entrega.CodDoc)}
                          </span>{' '}
                          · Fecha: {entrega.FecEntr || '—'}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border shrink-0 self-start sm:self-center ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Alertas de Stock Bajo / Inventario Prioritario */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-amber-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Control de Stock Crítico
                </h3>
                <p className="text-xs text-slate-400">
                  Ordenado de menor a mayor existencia
                </p>
              </div>
            </div>
            <Link
              to="/inventario"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
            >
              <span>Revisar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {listaStockPrioritario.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-400">
                Sin registros de inventario.
              </div>
            ) : (
              listaStockPrioritario.map((inv) => {
                const lote = lotes.find((l) => l.CodLot === inv.CodLot);
                const prod = productos.find(
                  (p) => p.CodProd === lote?.CodProd
                );
                const cant = parseCantidadInventario(inv.CantPro);
                const critico = cant <= 25;

                return (
                  <div
                    key={inv.CodInv}
                    className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">
                        {lote?.NomProd || prod?.NomProd || 'Lote'}
                      </p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Inv. {formatCodigo(inv.CodInv)} · Lote{' '}
                        {formatCodigo(inv.CodLot)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full border shrink-0 ${
                        critico
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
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
    </div>
  );
}
