import { type FormEvent, useState } from 'react';
import { X, Users, Lock } from 'lucide-react';
import { toTimeInputValue, toTimeTzValue } from '../../lib/dateUtils';
import type {
  NuevoUsuarioInput,
  TbUsuarios,
  TipoUsuario,
} from '../../types/agro';

interface UsuarioFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (usuario: NuevoUsuarioInput) => Promise<void> | void;
  initialData?: TbUsuarios | null;
}

export function UsuarioFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: UsuarioFormModalProps) {
  const [CedUsuario, setCedUsuario] = useState(initialData?.CedUsuario ?? '');
  const [NomUsu, setNomUsu] = useState(initialData?.NomUsu ?? '');
  const [ApeUsu, setApeUsu] = useState(initialData?.ApeUsu ?? '');
  const [NumTelf, setNumTelf] = useState(initialData?.NumTelf ?? '');
  const [emailUsu, setEmailUsu] = useState(initialData?.emailUsu ?? '');
  const [TipUsu, setTipUsu] = useState<TipoUsuario>(initialData?.TipUsu ?? 'O');
  const [FechReg, setFechReg] = useState(() =>
    toTimeInputValue(initialData?.FechReg)
  );
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setCedUsuario('');
    setNomUsu('');
    setApeUsu('');
    setNumTelf('');
    setEmailUsu('');
    setTipUsu('O');
    setFechReg(toTimeInputValue());
    setPassword('');
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await onSave({
        CedUsuario: CedUsuario.trim(),
        NomUsu: NomUsu.trim(),
        ApeUsu: ApeUsu.trim(),
        NumTelf: NumTelf.trim(),
        emailUsu: emailUsu.trim(),
        TipUsu,
        FechReg: toTimeTzValue(FechReg),
        password: password.trim() || undefined,
      });
      resetForm();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar el personal.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-emerald-950 to-teal-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {initialData ? 'Editar Personal' : 'Registrar Personal'}
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                {initialData
                  ? 'Actualiza los datos del integrante'
                  : 'Registra al integrante y su acceso al sistema'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
            >
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="CedUsuarioNew"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Cédula de Identidad
              </label>
              <input
                id="CedUsuarioNew"
                type="text"
                required
                disabled={Boolean(initialData)}
                value={CedUsuario}
                onChange={(e) => setCedUsuario(e.target.value)}
                placeholder="Ej. V-24109821"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 disabled:opacity-60 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="TipUsu"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Cargo / Rol
              </label>
              <select
                id="TipUsu"
                value={TipUsu}
                onChange={(e) => setTipUsu(e.target.value as TipoUsuario)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="O">Operador / Personal</option>
                <option value="S">Supervisor</option>
                <option value="A">Administrador</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="NomUsu"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nombre
              </label>
              <input
                id="NomUsu"
                type="text"
                required
                value={NomUsu}
                onChange={(e) => setNomUsu(e.target.value)}
                placeholder="Ej. Andrés"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="ApeUsu"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Apellido
              </label>
              <input
                id="ApeUsu"
                type="text"
                required
                value={ApeUsu}
                onChange={(e) => setApeUsu(e.target.value)}
                placeholder="Ej. Pérez"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="NumTelf"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Teléfono
              </label>
              <input
                id="NumTelf"
                type="text"
                required
                value={NumTelf}
                onChange={(e) => setNumTelf(e.target.value)}
                placeholder="0414-0000000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="FechRegUsu"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Hora de Registro
              </label>
              <input
                id="FechRegUsu"
                type="time"
                required
                value={FechReg}
                onChange={(e) => setFechReg(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="emailUsu"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Correo Electrónico
            </label>
            <input
              id="emailUsu"
              type="email"
              required
              value={emailUsu}
              onChange={(e) => setEmailUsu(e.target.value)}
              placeholder="correo@agrocontrol.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {!initialData && (
            <div>
              <label
                htmlFor="PasswordUsuario"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Contraseña de Acceso
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="PasswordUsuario"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres para el Login"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Con este correo y contraseña el personal podrá iniciar sesión en el sistema.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : initialData
                ? 'Actualizar Personal'
                : 'Guardar Personal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
