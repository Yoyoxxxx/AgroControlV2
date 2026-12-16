import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Plus,
  Truck,
  Sprout,
  Users,
  Building2,
  Warehouse,
  CalendarClock,
  Layers,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { StatCard } from '../ui/StatCard';
import { EntregaFormModal } from '../entregas/EntregaFormModal';
import { formatCodigo, parseCantidadInventario } from '../../types/agro';
import { normalizarRol } from '../../lib/roles';

export function AdminDashboard() {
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

  const entregasHoy = entregas.filter((e) =>
    e.FecEntr?.startsWith(hoy)
  ).length;
  const empresasActivas = empresas.filter(
    (e) => (e.stsEmp || 'A').toUpperCase() !== 'I'
  ).length;
  const transportistasActivos = transportistas.filter(
    (t) => (t.stsTran || 'A').toUpperCase() !== 'I'
  ).length;

  const conteoRoles = usuarios.reduce(
    (acc, u) => {
      const r = normalizarRol(u.TipUsu);
      acc[r] += 1;
      return acc;
    },
    { A: 0, S: 0, O: 0 }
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
      {/* Banner Ejecutivo Administrador */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-emerald-300 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Panel de Administración · Acceso Total</span>
          </span>
          <h2 className="text-2xl font-bold tracking-tight">
            Bienvenido, {usuarioActual.NomUsu} {usuarioActual.ApeUsu}
          </h2>
          <p className="text-sm text-emerald-100/80 mt-1 max-w-xl">
            Control integral de operaciones, inventario, directorios, reportes
            mensuales y gestión de cuentas del personal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/usuarios"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-semibold transition-all"
          >
            <Users className="w-4 h-4" />
            <span>Personal</span>
          </Link>
          <Link
            to="/reportes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-semibold transition-all"
          >
            <BarChart3 className="w-4 h-4" />
            <span>Reportes</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsEntregaModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-emerald-950 text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Registrar Entrega</span>
          </button>
        </div>
      </div>

      {/* KPIs Globales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Entregas Totales"
          value={String(entregas.length)}
          subtitle={`${entregasHoy} despachadas hoy`}
          icon={<Truck className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          title="Inventario y Lotes"
          value={String(inventario.length)}
          subtitle={`${lotes.length} lotes · ${productos.length} productos`}
          icon={<Warehouse className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          title="Empresas y Transporte"
          value={`${empresasActivas} / ${transportistasActivos}`}
          subtitle={`${empresas.length} empresas · ${transportistas.length} transportistas`}
          icon={<Building2 className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          title="Equipo y Roles"
          value={String(usuarios.length)}
          subtitle={`${conteoRoles.A} Admin · ${conteoRoles.S} Sup. · ${conteoRoles.O} Oper.`}
          icon={<Users className="w-5 h-5" />}
          accent="violet"
        />
      </div>

      {/* Contenido en 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Últimas entregas */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Entregas Recientes del Sistema
                </h3>
                <p className="text-xs text-slate-400">
                  Actividad global de despachos
                </p>
              </div>
            </div>
            <Link
              to="/entregas"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {entregas.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-400">
                Aún no se han registrado entregas.
              </div>
            ) : (
              entregas.slice(0, 5).map((entrega) => (
                <div
                  key={entrega.CodEntr}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-emerald-50/30 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0 mt-0.5">
                      <Sprout className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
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
                        <span className="text-slate-800 font-semibold">
                          {getNombreEmpresa(entrega.CodDoc)}
                        </span>{' '}
                        · Transporte:{' '}
                        <span className="text-slate-700 font-medium">
                          {getNombreTransportista(entrega.CedTranspor)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 shrink-0 pl-13 sm:pl-0">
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

        {/* Stock en Inventario */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Stock en Inventario
              </h3>
              <p className="text-xs text-slate-400">
                Existencias actuales por lote
              </p>
            </div>
            <Link
              to="/inventario"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>Ver todo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {inventario.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-400">
                Sin registros de inventario disponibles.
              </div>
            ) : (
              inventario.slice(0, 6).map((inv) => {
                const lote = lotes.find((l) => l.CodLot === inv.CodLot);
                const prod = productos.find(
                  (p) => p.CodProd === lote?.CodProd
                );
                const cant = parseCantidadInventario(inv.CantPro);

                return (
                  <div
                    key={inv.CodInv}
                    className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-semibold text-slate-800 truncate flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {lote?.NomProd || prod?.NomProd || 'Lote'}
                        </span>
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Lote {formatCodigo(inv.CodLot, 6)} · Resp.{' '}
                        {inv.CedUsuario}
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
    </div>
  );
}
