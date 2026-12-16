import { useMemo, useState } from 'react';
import {
  PackageCheck,
  TrendingUp,
  Warehouse,
  Building2,
  Sprout,
  Truck,
} from 'lucide-react';
import { useAgroData } from '../../hooks/useAgroData';
import { StatCard } from '../../components/ui/StatCard';
import { ReportesHeader } from '../../components/reportes/ReportesHeader';
import { TendenciaMensualChart } from '../../components/reportes/TendenciaMensualChart';
import { EstadoEntregasCard } from '../../components/reportes/EstadoEntregasCard';
import { MovimientosMensualesTable } from '../../components/reportes/MovimientosMensualesTable';
import {
  construirReporteMensual,
  exportarReporteMensualCsv,
  getMesActualKey,
} from '../../lib/reportesUtils';

export function ReportesPage() {
  const {
    usuarios,
    transportistas,
    empresas,
    productos,
    lotes,
    inventario,
    entregas,
  } = useAgroData();

  const [mesSeleccionado, setMesSeleccionado] = useState<string>(() =>
    getMesActualKey()
  );

  const reporte = useMemo(
    () =>
      construirReporteMensual(
        {
          usuarios,
          transportistas,
          empresas,
          productos,
          lotes,
          inventario,
          entregas,
        },
        mesSeleccionado
      ),
    [
      usuarios,
      transportistas,
      empresas,
      productos,
      lotes,
      inventario,
      entregas,
      mesSeleccionado,
    ]
  );

  const maxProductoCantidad = Math.max(
    1,
    ...reporte.topProductos.map((p) => p.cantidad)
  );

  const variacionTexto =
    reporte.variacionEntregas > 0
      ? `+${reporte.variacionEntregas}% vs mes anterior`
      : reporte.variacionEntregas < 0
      ? `${reporte.variacionEntregas}% vs mes anterior`
      : `Igual al mes anterior (${reporte.entregasMesAnterior})`;

  return (
    <div className="space-y-6">
      <ReportesHeader
        mesSeleccionado={mesSeleccionado}
        onMesChange={setMesSeleccionado}
        totalMovimientos={reporte.movimientos.length}
        onExportCsv={() =>
          exportarReporteMensualCsv(mesSeleccionado, reporte.movimientos)
        }
        onPrint={() => window.print()}
      />

      {/* Indicadores clave del mes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Entregas del Mes"
          value={String(reporte.totalEntregas)}
          subtitle={variacionTexto}
          icon={<PackageCheck className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          title="Volumen Despachado"
          value={reporte.volumenEntregadoMes.toFixed(2)}
          subtitle={
            reporte.topProductos[0]
              ? `Mayor rubro: ${reporte.topProductos[0].nombre}`
              : 'Sin despachos en el mes'
          }
          icon={<TrendingUp className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          title="Inventario y Lotes"
          value={`${reporte.totalInventarioMes} / ${reporte.totalLotesMes}`}
          subtitle={`${reporte.volumenIngresadoInventarioMes.toFixed(
            2
          )} unid. ingresadas`}
          icon={<Warehouse className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          title="Nuevos Registros"
          value={String(reporte.totalAltasDirectorio)}
          subtitle={`${reporte.productosMesCount} prod. · ${reporte.empresasMesCount} emp. · ${reporte.transportistasMesCount} transp.`}
          icon={<Building2 className="w-5 h-5" />}
          accent="violet"
        />
      </div>

      {/* Gráfica de tendencia + Estado de entregas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TendenciaMensualChart
            serie={reporte.serie6Meses}
            mesSeleccionado={mesSeleccionado}
            onSelectMes={setMesSeleccionado}
          />
        </div>
        <EstadoEntregasCard
          estados={reporte.estadosEntrega}
          totalEntregas={reporte.totalEntregas}
        />
      </div>

      {/* Rankings del mes: Productos, Empresas y Transportistas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Productos Despachados */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Productos Más Despachados
              </h3>
              <p className="text-xs text-slate-400">Volumen entregado en el mes</p>
            </div>
          </div>

          {reporte.topProductos.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Sin despachos de productos en este mes.
            </p>
          ) : (
            <div className="space-y-3.5">
              {reporte.topProductos.slice(0, 5).map((item) => {
                const pct = Math.max(
                  8,
                  Math.round((item.cantidad / maxProductoCantidad) * 100)
                );
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 truncate">
                        {item.nombre}
                      </span>
                      <span className="font-bold text-emerald-700 shrink-0">
                        {item.cantidad.toFixed(2)} {item.unidad}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {item.conteo}{' '}
                      {item.conteo === 1 ? 'entrega' : 'entregas'} ·{' '}
                      {item.subtitulo}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Empresas Receptoras */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Empresas con Más Entregas
              </h3>
              <p className="text-xs text-slate-400">
                Actividad receptora mensual
              </p>
            </div>
          </div>

          {reporte.topEmpresas.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Sin entregas a empresas en este mes.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reporte.topEmpresas.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {item.nombre}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">
                      {item.subtitulo}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200">
                      {item.conteo}{' '}
                      {item.conteo === 1 ? 'entrega' : 'entregas'}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {item.cantidad.toFixed(2)} unid.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Transportistas */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Transportistas Más Activos
              </h3>
              <p className="text-xs text-slate-400">
                Viajes realizados en el mes
              </p>
            </div>
          </div>

          {reporte.topTransportistas.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Sin actividad de transportistas en este mes.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reporte.topTransportistas.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {item.nombre}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {item.subtitulo}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      {item.conteo} {item.conteo === 1 ? 'viaje' : 'viajes'}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {item.cantidad.toFixed(2)} unid.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabla cronológica de todos los movimientos del mes */}
      <MovimientosMensualesTable
        movimientos={reporte.movimientos}
        etiquetaMes={reporte.etiquetaMes}
      />
    </div>
  );
}
