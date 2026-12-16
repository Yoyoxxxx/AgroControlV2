import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
} from 'lucide-react';
import {
  desplazarMesKey,
  formatearMesLargo,
  getMesActualKey,
} from '../../lib/reportesUtils';

interface ReportesHeaderProps {
  mesSeleccionado: string;
  onMesChange: (nuevoMes: string) => void;
  totalMovimientos: number;
  onExportCsv: () => void;
  onPrint: () => void;
}

export function ReportesHeader({
  mesSeleccionado,
  onMesChange,
  totalMovimientos,
  onExportCsv,
  onPrint,
}: ReportesHeaderProps) {
  const mesActual = getMesActualKey();
  const esMesActual = mesSeleccionado === mesActual;

  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Reportes Mensuales
          </h2>
          <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full capitalize">
            {formatearMesLargo(mesSeleccionado)}
          </span>
          <span className="px-2.5 py-0.5 text-xs font-medium bg-slate-100 text-slate-600 rounded-full">
            {totalMovimientos} movimientos
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Resumen consolidado de entregas, inventario, lotes y altas del periodo.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 print:hidden">
        {/* Selector de mes con flechas */}
        <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl shadow-2xs p-1">
          <button
            type="button"
            onClick={() => onMesChange(desplazarMesKey(mesSeleccionado, -1))}
            title="Mes anterior"
            aria-label="Mes anterior"
            className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="relative flex items-center px-1">
            <Calendar className="w-4 h-4 text-emerald-600 absolute left-2.5 pointer-events-none" />
            <input
              type="month"
              value={mesSeleccionado}
              onChange={(e) => {
                if (e.target.value) onMesChange(e.target.value);
              }}
              aria-label="Seleccionar mes del reporte"
              className="pl-8 pr-2 py-1.5 text-sm font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => onMesChange(desplazarMesKey(mesSeleccionado, 1))}
            title="Mes siguiente"
            aria-label="Mes siguiente"
            className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {!esMesActual && (
          <button
            type="button"
            onClick={() => onMesChange(mesActual)}
            className="px-3 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            Mes actual
          </button>
        )}

        <button
          type="button"
          onClick={onExportCsv}
          disabled={totalMovimientos === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-emerald-600" />
          <span>Exportar CSV</span>
        </button>

        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir / PDF</span>
        </button>
      </div>
    </div>
  );
}
