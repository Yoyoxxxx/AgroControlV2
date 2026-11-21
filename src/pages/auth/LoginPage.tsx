import { type FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import {
  loginConCorreoYClave,
  registrarConCorreoYClave,
} from '../../services/authService';
import { obtenerUsuarioPorEmail } from '../../services/usuariosService';
import { useAgroData } from '../../hooks/useAgroData';
import type { TabUsuario } from '../../types/agro';

export function LoginPage() {
  const navigate = useNavigate();
  const { session, recargarDatos } = useAgroData();

  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [perfilDetectado, setPerfilDetectado] = useState<TabUsuario | null>(
    null
  );

  if (session) {
    return <Navigate to="/home" replace />;
  }

  const handleVerificarCorreoTabUsuario = async (correo: string) => {
    const limpio = correo.trim();
    if (!limpio || !limpio.includes('@')) {
      setPerfilDetectado(null);
      return;
    }

    try {
      const encontrado = await obtenerUsuarioPorEmail(limpio);
      setPerfilDetectado(encontrado);
    } catch {
      setPerfilDetectado(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (modo === 'login') {
        await loginConCorreoYClave(email, password);
        await recargarDatos();
        navigate('/home');
      } else {
        const res = await registrarConCorreoYClave(email, password);
        if (res.session) {
          await recargarDatos();
          navigate('/home');
        } else {
          setInfoMsg(
            `Correo vinculado con ${res.perfilTabUsuario.NombUsuario} ${res.perfilTabUsuario.ApeUsuario} (C.I. ${res.perfilTabUsuario.CedUsuario}). Ya puedes iniciar sesión.`
          );
          setModo('login');
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo autenticar con Supabase'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          {modo === 'login'
            ? 'Iniciar Sesión'
            : 'Activar Correo de Personal'}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {modo === 'login'
            ? 'Ingresa con tu correo registrado y contraseña'
            : 'Usa el correo que ya tienes en TabUsuario para crear tu clave de acceso'}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {infoMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>{infoMsg}</span>
        </div>
      )}

      {perfilDetectado && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2.5">
          <UserCheck className="w-4 h-4 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">
              {perfilDetectado.NombUsuario} {perfilDetectado.ApeUsuario}
            </p>
            <p className="text-emerald-700">
              C.I. {perfilDetectado.CedUsuario} · Rol {perfilDetectado.TipUsuario}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={(e) => void handleVerificarCorreoTabUsuario(e.target.value)}
              placeholder="Correo registrado en TabUsuario"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Contraseña
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>
            {submitting
              ? 'Verificando en TabUsuario...'
              : modo === 'login'
              ? 'Iniciar Sesión'
              : 'Vincular Correo y Crear Clave'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-slate-100 text-center">
        <button
          type="button"
          onClick={() => {
            setModo(modo === 'login' ? 'registro' : 'login');
            setErrorMsg(null);
            setInfoMsg(null);
            void handleVerificarCorreoTabUsuario(email);
          }}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
        >
          {modo === 'login'
            ? '¿Ya estás en TabUsuario pero no tienes clave? Activa tu correo aquí'
            : '¿Ya creaste tu clave? Inicia sesión aquí'}
        </button>
      </div>
    </div>
  );
}
