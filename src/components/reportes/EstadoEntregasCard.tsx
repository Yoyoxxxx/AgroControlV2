import { PieChart } from 'lucide-react';

interface EstadoEntregasCardProps {
  estados: {
    E: number;
    T: number;
    P: number;
    C: number;
  };
  totalEntregas: number;
}

const ITEMS_ESTADO = [
  {
    key: 'E' as const,
    label: 'Entregadas',
    barColor: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    key: 'T' as const,
    label: 'En Tránsito',
    barColor: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  {
    key: 'P' as const,
    label: 'Pendientes',
    barColor: 'bg-amber-400',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    key: 'C' as const,
    label: 'Canceladas',
    barColor: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
  },
];

export function EstadoEntregasCard({
  estados,
  totalEntregas,
}: EstadoEntregasCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
          <PieChart className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Estado de Entregas del Mes
          </h3>
          <p className="text-xs text-slate-400">
            Distribución por estatus operativo
          </p>
        </div>
      </div>

      {totalEntregas === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8 text-center">
          <p className="text-xs text-slate-400">
            No se registraron entregas durante este mes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {ITEMS_ESTADO.map((item) => {
            const count = estados[item.key];
            const pct =
              totalEntregas > 0
                ? Math.round((count / totalEntregas) * 100)
                : 0;

            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold border ${item.badge}`}
                    >
                      {count}
                    </span>
                    <span className="text-slate-400 font-medium w-9 text-right">
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full transition-all ${item.barColor}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
