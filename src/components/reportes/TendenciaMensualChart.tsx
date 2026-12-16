import { BarChart3 } from 'lucide-react';
import type { ResumenMesSerie } from '../../lib/reportesUtils';

interface TendenciaMensualChartProps {
  serie: ResumenMesSerie[];
  mesSeleccionado: string;
  onSelectMes: (mesKey: string) => void;
}

export function TendenciaMensualChart({
  serie,
  mesSeleccionado,
  onSelectMes,
}: TendenciaMensualChartProps) {
  const maxValor = Math.max(
    1,
    ...serie.flatMap((m) => [m.entregas, m.inventario, m.lotes])
  );

  const calcHeight = (valor: number) => {
    if (valor === 0) return '4px';
    const pct = Math.max(10, Math.round((valor / maxValor) * 100));
    return `${pct}%`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Movimiento de los Últimos 6 Meses
            </h3>
            <p className="text-xs text-slate-400">
              Haz clic en cualquier mes para inspeccionar su detalle
            </p>
          </div>
        </div>

        {/* Leyenda */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
            Entregas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" />
            Inventario
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
            Lotes
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-56 pt-4 border-b border-slate-100 pb-2">
        {serie.map((item) => {
          const activo = item.mesKey === mesSeleccionado;
          return (
            <button
              key={item.mesKey}
              type="button"
              onClick={() => onSelectMes(item.mesKey)}
              title={`${item.etiquetaLarga}: ${item.entregas} entregas, ${item.inventario} inventario, ${item.lotes} lotes`}
              className={`group flex flex-col items-center h-full justify-end rounded-xl px-1.5 py-2 transition-colors cursor-pointer ${
                activo
                  ? 'bg-emerald-50/70 ring-1 ring-emerald-200'
                  : 'hover:bg-slate-50'
              }`}
            >
              <span className="text-[11px] font-bold text-slate-500 mb-2">
                {item.totalMovimientos}
              </span>

              <div className="flex items-end justify-center gap-1 sm:gap-1.5 w-full flex-1">
                <div className="flex-1 max-w-4 h-full flex items-end">
                  <div
                    style={{ height: calcHeight(item.entregas) }}
                    className={`w-full rounded-t-md transition-all ${
                      item.entregas > 0
                        ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
                <div className="flex-1 max-w-4 h-full flex items-end">
                  <div
                    style={{ height: calcHeight(item.inventario) }}
                    className={`w-full rounded-t-md transition-all ${
                      item.inventario > 0
                        ? 'bg-gradient-to-t from-sky-600 to-sky-400'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
                <div className="flex-1 max-w-4 h-full flex items-end">
                  <div
                    style={{ height: calcHeight(item.lotes) }}
                    className={`w-full rounded-t-md transition-all ${
                      item.lotes > 0
                        ? 'bg-gradient-to-t from-amber-500 to-amber-300'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Etiquetas de meses */}
      <div className="grid grid-cols-6 gap-2 sm:gap-4 mt-2.5 text-center">
        {serie.map((item) => {
          const activo = item.mesKey === mesSeleccionado;
          return (
            <div key={item.mesKey}>
              <p
                className={`text-xs font-bold ${
                  activo ? 'text-emerald-700' : 'text-slate-600'
                }`}
              >
                {item.etiquetaCorta}
              </p>
              <p className="text-[10px] text-slate-400">
                {item.mesKey.slice(0, 4)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
