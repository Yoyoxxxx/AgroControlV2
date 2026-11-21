import { supabase, supabaseSinSesion } from '../lib/supabase';
import type {
  ActualizarUsuarioInput,
  NuevoUsuarioInput,
  TabUsuario,
} from '../types/agro';

const TABLE_NAME = 'TabUsuario';

export async function listarUsuarios(): Promise<TabUsuario[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('NombUsuario', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TabUsuario[];
}

export async function obtenerUsuarioPorCedula(
  cedUsuario: string
): Promise<TabUsuario | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('CedUsuario', cedUsuario)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as TabUsuario | null) ?? null;
}

/**
 * Busca un usuario en TabUsuario por su EmailUsuario (insensible a mayúsculas/minúsculas)
 */
export async function obtenerUsuarioPorEmail(
  email: string
): Promise<TabUsuario | null> {
  const cleanEmail = email.trim();
  if (!cleanEmail) return null;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .ilike('EmailUsuario', `%${cleanEmail}%`)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as TabUsuario | null) ?? null;
}

/**
 * Crea el registro en TabUsuario y simultáneamente registra el correo y contraseña
 * en Supabase Auth sin cerrar la sesión del administrador actual.
 */
export async function crearUsuario(
  input: NuevoUsuarioInput
): Promise<TabUsuario> {
  const { password, ...datosTabla } = input;

  // 1. Insertar datos en TabUsuario
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([datosTabla])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  // 2. Si se proporcionó contraseña, crear usuario en Supabase Auth
  if (password && password.trim().length > 0) {
    const { error: authError } = await supabaseSinSesion.auth.signUp({
      email: datosTabla.EmailUsuario.trim(),
      password: password.trim(),
      options: {
        data: {
          CedUsuario: datosTabla.CedUsuario,
          NombUsuario: datosTabla.NombUsuario,
          ApeUsuario: datosTabla.ApeUsuario,
          TipUsuario: datosTabla.TipUsuario,
        },
      },
    });

    if (authError) {
      throw new Error(
        `Usuario guardado en TabUsuario, pero ocurrió un aviso en Auth: ${authError.message}`
      );
    }
  }

  return data as TabUsuario;
}

export async function actualizarUsuario(
  cedUsuario: string,
  cambios: ActualizarUsuarioInput
): Promise<TabUsuario> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CedUsuario', cedUsuario)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as TabUsuario;
}

export async function eliminarUsuario(cedUsuario: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CedUsuario', cedUsuario);

  if (error) {
    throw new Error(error.message);
  }
}
