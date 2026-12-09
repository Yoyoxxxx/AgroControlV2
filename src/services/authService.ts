import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import { obtenerUsuarioPorEmail } from './usuariosService';

/**
 * Iniciar sesión con correo y contraseña.
 * Primero autentica contra Supabase Auth (sin consultar la base de datos antes de autenticar)
 * y luego verifica la autorización del perfil ya con sesión válida.
 */
export async function loginConCorreoYClave(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error || !data.session) {
    throw new Error(
      sanitizarError(error, 'Correo electrónico o contraseña incorrectos.')
    );
  }

  // Ya autenticado, verificar que el usuario exista en el directorio autorizado
  try {
    const perfilAutorizado = await obtenerUsuarioPorEmail(cleanEmail);
    if (!perfilAutorizado) {
      await supabase.auth.signOut();
      throw new Error('No tienes autorización para acceder al sistema.');
    }
  } catch (err) {
    await supabase.auth.signOut();
    if (
      err instanceof Error &&
      err.message === 'No tienes autorización para acceder al sistema.'
    ) {
      throw err;
    }
    throw new Error('No se pudo verificar tu acceso. Intenta nuevamente.');
  }

  return data;
}

/**
 * Verifica si un correo está autorizado para activar acceso usando la función RPC segura
 * (que retorna solo un booleano sin exponer datos personales).
 */
async function verificarCorreoAutorizado(cleanEmail: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('fn_correo_autorizado', {
    p_email: cleanEmail,
  });

  if (!error && typeof data === 'boolean') {
    return data;
  }

  // Fallback seguro si el administrador aún no ejecutó el script SQL actualizado
  try {
    const perfil = await obtenerUsuarioPorEmail(cleanEmail);
    return Boolean(perfil);
  } catch {
    return false;
  }
}

/**
 * Activa contraseña de acceso en Supabase Auth para personal autorizado,
 * sin revelar datos personales ni nombres internos de tablas.
 */
export async function registrarConCorreoYClave(
  email: string,
  password: string
): Promise<{
  session: Awaited<ReturnType<typeof supabase.auth.signUp>>['data']['session'];
}> {
  const cleanEmail = email.trim().toLowerCase();

  const autorizado = await verificarCorreoAutorizado(cleanEmail);
  if (!autorizado) {
    throw new Error(
      'No se pudo activar la cuenta. Verifica el correo ingresado o contacta al administrador.'
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
  });

  if (error) {
    throw new Error(
      sanitizarError(
        error,
        'No se pudo activar la cuenta. Intenta nuevamente.'
      )
    );
  }

  return { session: data.session };
}

/**
 * Cerrar la sesión activa en Supabase Auth
 */
export async function cerrarSesionSupabase() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(sanitizarError(error, 'Error al cerrar sesión.'));
  }
}

/**
 * Obtener la sesión actual de Supabase Auth
 */
export async function obtenerSesionActual() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(sanitizarError(error, 'Error al verificar la sesión.'));
  }
  return data.session;
}
