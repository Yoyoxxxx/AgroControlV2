import { Truck, Calendar, Pencil, Trash2 } from 'lucide-react';
import type { TbTransportistas } from '../../types/agro';

interface TransportistasTableProps {
  transportistas: TbTransportistas[];
  onEditTransportista: (transportista: TbTransportistas) => void;
  onDeleteTransportista: (cedTranspor: string) => void;
}

const getEstadoBadge = (sts: string) => {
  const normalizado = (sts || 'A').toUpperCase();
  if (normalizado === 'I' || normalizado === 'INACTIVO') {
    return {
      label: 'Inactivo',
      style: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  return {
    label: 'Activo',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };
};

export function TransportistasTable({
  transportistas,
  onEditTransportista,
  onDeleteTransportista,
}: TransportistasTableProps) {
  if (transportistas.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Truck className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          No se encontraron transportistas
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Registra un transportista para poder seleccionarlo al despachar entregas.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Cédula</th>
              <th className="py-3.5 px-5">Nombre del Transportista</th>
              <th className="py-3.5 px-5">Estado</th>
              <th className="py-3.5 px-5">Fecha de Registro</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {transportistas.map((t) => {
              const badge = getEstadoBadge(t.stsTran);

              return (
                <tr
                  key={t.CedTranspor}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                    {t.CedTranspor}
                  </td>
                  <td className="py-4 px-5 font-semibold text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <span>{t.NomTransp}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {t.FecCrea
                          ? new Date(t.FecCrea).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditTransportista(t)}
                        title="Editar transportista"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTransportista(t.CedTranspor)}
                        title="Eliminar transportista"
                        className="p-2 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
