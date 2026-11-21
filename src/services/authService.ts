import { supabase } from '../lib/supabase';
import { obtenerUsuarioPorEmail } from './usuariosService';
import type { TabUsuario } from '../types/agro';

/**
 * Iniciar sesión con correo y contraseña validando que exista en TabUsuario
 */
export async function loginConCorreoYClave(email: string, password: string) {
  const cleanEmail = email.trim();

  // 1. Verificar que el correo exista en TabUsuario
  const perfilTabUsuario = await obtenerUsuarioPorEmail(cleanEmail);
  if (!perfilTabUsuario) {
    throw new Error(
      'Este correo no existe en TabUsuario. Solo el personal registrado en la tabla TabUsuario tiene acceso.'
    );
  }

  // 2. Autenticar en Supabase Auth
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { ...data, perfilTabUsuario };
}

/**
 * Registrar contraseña en Supabase Auth únicamente si el correo ya existe en TabUsuario,
 * vinculando los metadatos del registro de TabUsuario con la cuenta de Auth.
 */
export async function registrarConCorreoYClave(
  email: string,
  password: string
): Promise<{
  session: Awaited<ReturnType<typeof supabase.auth.signUp>>['data']['session'];
  user: Awaited<ReturnType<typeof supabase.auth.signUp>>['data']['user'];
  perfilTabUsuario: TabUsuario;
}> {
  const cleanEmail = email.trim();

  // 1. Validar que el correo ya esté registrado en TabUsuario
  const perfilTabUsuario = await obtenerUsuarioPorEmail(cleanEmail);
  if (!perfilTabUsuario) {
    throw new Error(
      'El correo ingresado no está registrado en TabUsuario. Primero debe existir en TabUsuario para poder crear su contraseña.'
    );
  }

  // 2. Crear usuario en Supabase Auth vinculado a los datos de TabUsuario
  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        CedUsuario: perfilTabUsuario.CedUsuario,
        NombUsuario: perfilTabUsuario.NombUsuario,
        ApeUsuario: perfilTabUsuario.ApeUsuario,
        TipUsuario: perfilTabUsuario.TipUsuario,
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    session: data.session,
    user: data.user,
    perfilTabUsuario,
  };
}

/**
 * Cerrar la sesión activa en Supabase Auth
 */
export async function cerrarSesionSupabase() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Obtener la sesión actual de Supabase Auth
 */
export async function obtenerSesionActual() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(error.message);
  }
  return data.session;
}
