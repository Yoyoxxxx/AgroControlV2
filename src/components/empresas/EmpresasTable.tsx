import { Building2, Calendar, Pencil, Trash2 } from 'lucide-react';
import type { TbEmpresas } from '../../types/agro';

interface EmpresasTableProps {
  empresas: TbEmpresas[];
  onEditEmpresa: (empresa: TbEmpresas) => void;
  onDeleteEmpresa: (codDoc: string) => void;
}

const getEstadoBadge = (sts: string) => {
  const normalizado = (sts || 'A').toUpperCase();
  if (normalizado === 'I' || normalizado === 'INACTIVA' || normalizado === 'INACTIVO') {
    return {
      label: 'Inactiva',
      style: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  return {
    label: 'Activa',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };
};

export function EmpresasTable({
  empresas,
  onEditEmpresa,
  onDeleteEmpresa,
}: EmpresasTableProps) {
  if (empresas.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Building2 className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          No se encontraron empresas
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Registra una empresa receptora para asignarla en las entregas.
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
              <th className="py-3.5 px-5">Documento / RIF</th>
              <th className="py-3.5 px-5">Nombre de la Empresa</th>
              <th className="py-3.5 px-5">Estado</th>
              <th className="py-3.5 px-5">Fecha de Creación</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {empresas.map((emp) => {
              const badge = getEstadoBadge(emp.stsEmp);

              return (
                <tr
                  key={emp.CodDoc}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                    {emp.CodDoc}
                  </td>
                  <td className="py-4 px-5 font-semibold text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <span>{emp.NomEmp}</span>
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
                        {emp.FecCrea
                          ? new Date(emp.FecCrea).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditEmpresa(emp)}
                        title="Editar empresa"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEmpresa(emp.CodDoc)}
                        title="Eliminar empresa"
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
