import { Users, Mail, Phone, Pencil, Trash2 } from 'lucide-react';
import type { TabUsuario } from '../../types/agro';

interface UsuariosTableProps {
  usuarios: TabUsuario[];
  onEditUsuario: (usuario: TabUsuario) => void;
  onDeleteUsuario: (cedUsuario: string) => void;
}

const rolLabel: Record<string, { label: string; style: string }> = {
  A: {
    label: 'Administrador',
    style: 'bg-emerald-950 text-emerald-200 border-emerald-900',
  },
  S: {
    label: 'Supervisor',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  O: {
    label: 'Operador / Personal',
    style: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export function UsuariosTable({
  usuarios,
  onEditUsuario,
  onDeleteUsuario,
}: UsuariosTableProps) {
  if (usuarios.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          <Users className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          Sin personal encontrado
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Registra un nuevo miembro del personal para asignarle entregas.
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
              <th className="py-3.5 px-5">Personal</th>
              <th className="py-3.5 px-5">Cédula</th>
              <th className="py-3.5 px-5">Teléfono</th>
              <th className="py-3.5 px-5">Correo Electrónico</th>
              <th className="py-3.5 px-5">Rol</th>
              <th className="py-3.5 px-5">Hora Registro</th>
              <th className="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {usuarios.map((u) => {
              const rol = rolLabel[u.TipUsuario] ?? {
                label: u.TipUsuario || 'Personal',
                style: 'bg-slate-100 text-slate-700 border-slate-200',
              };

              return (
                <tr
                  key={u.CedUsuario}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-4 px-5 font-semibold text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                        {u.NombUsuario?.[0] ?? 'U'}
                        {u.ApeUsuario?.[0] ?? ''}
                      </div>
                      <span>
                        {u.NombUsuario} {u.ApeUsuario}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                    {u.CedUsuario}
                  </td>
                  <td className="py-4 px-5 text-slate-600 text-xs whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{u.TlfUsuario}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-slate-600 text-xs">
                    <div className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{u.EmailUsuario}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${rol.style}`}
                    >
                      {rol.label}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs font-mono text-slate-500 whitespace-nowrap">
                    {u.FechReg ? u.FechReg.slice(0, 8) : '—'}
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditUsuario(u)}
                        title="Editar personal"
                        className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteUsuario(u.CedUsuario)}
                        title="Eliminar personal"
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
