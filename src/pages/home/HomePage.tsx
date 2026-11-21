import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Plus,
  Truck,
  Sprout,
  Users,
  UserCheck,
  CalendarClock,
} from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { StatCard } from '../../components/ui/StatCard';
import { EntregaFormModal } from '../../components/entregas/EntregaFormModal';

export function HomePage() {
  const { productos, entregas, usuarios, usuarioActual, registrarEntrega } =
    useAgroData();
  const [isEntregaModalOpen, setIsEntregaModalOpen] = useState(false);
  const [hoy] = useState(() => new Date().toISOString().slice(0, 10));
  const entregasHoy = entregas.filter((e) =>
    e.FechEntrega?.startsWith(hoy)
  ).length;

  const getNombreProducto = (codProducto: string) =>
    productos.find((p) => p.CodProducto === codProducto)?.NombProducto ??
    'Cultivo';

  const getMedidaProducto = (codProducto: string) =>
    productos.find((p) => p.CodProducto === codProducto)?.MedProducto ?? '';

  return (
    <div className="space-y-6">
      {/* Banner superior */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-emerald-300 mb-2">
            Gestión de Operaciones
          </span>
          <h2 className="text-2xl font-bold tracking-tight">
            Hola, {usuarioActual.NombUsuario} {usuarioActual.ApeUsuario}
          </h2>
          <p className="text-sm text-emerald-100/80 mt-1 max-w-xl">
            Supervisa el inventario de cosechas y registra las entregas de productos asignadas al personal de campo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsEntregaModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-emerald-950 text-sm font-bold rounded-xl shadow-md transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Registrar Entrega</span>
        </button>
      </div>

      {/* Tarjetas de indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Entregas Realizadas"
          value={String(entregas.length)}
          subtitle={`${entregasHoy} despachadas hoy`}
          icon={<Truck className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          title="Cultivos en Stock"
          value={String(productos.length)}
          subtitle="Rubros disponibles"
          icon={<Sprout className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          title="Personal Registrado"
          value={String(usuarios.length)}
          subtitle="Activos en directorio"
          icon={<Users className="w-5 h-5" />}
          accent="violet"
        />
        <StatCard
          title="Última Recepción"
          value={entregas[0]?.NombRecib ?? '—'}
          subtitle={
            entregas[0] ? `C.I. ${entregas[0].CedRecib}` : 'Sin entregas aún'
          }
          icon={<UserCheck className="w-5 h-5" />}
          accent="amber"
        />
      </div>

      {/* Contenido principal en 2 columnas */}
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
                  Entregas Recientes al Personal
                </h3>
                <p className="text-xs text-slate-400">
                  Últimos despachos registrados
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
            {entregas.slice(0, 5).map((entrega) => (
              <div
                key={entrega.CodEntregas}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-emerald-50/30 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0 mt-0.5">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {getNombreProducto(entrega.CodProducto)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        {entrega.CantEntrega.toFixed(2)}{' '}
                        {getMedidaProducto(entrega.CodProducto)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Recibe:{' '}
                      <span className="text-slate-800 font-semibold">
                        {entrega.NombRecib}
                      </span>{' '}
                      (C.I. {entrega.CedRecib}) · Transporte:{' '}
                      <span className="text-slate-700 font-medium">
                        {entrega.NombTransporte}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 shrink-0 pl-13 sm:pl-0">
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>
                    {entrega.FechEntrega
                      ? new Date(entrega.FechEntrega).toLocaleDateString()
                      : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Disponibilidad de Cultivos */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Disponibilidad de Cultivos
              </h3>
              <p className="text-xs text-slate-400">Stock actual en almacén</p>
            </div>
            <Link
              to="/cultivos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>Inventario</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {productos.map((prod) => (
              <div
                key={prod.CodProducto}
                className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <p className="font-semibold text-slate-800 truncate">
                    {prod.NombProducto}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    C.I. Resp: {prod.CedUsuario}
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 shrink-0">
                  {prod.CantProducto.toFixed(2)} {prod.MedProducto}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <EntregaFormModal
        isOpen={isEntregaModalOpen}
        onClose={() => setIsEntregaModalOpen(false)}
        onSave={registrarEntrega}
        productos={productos}
        usuarios={usuarios}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
      />
    </div>
  );
}
