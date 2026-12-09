import { supabase, supabaseSinSesion } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarUsuarioInput,
  NuevoUsuarioInput,
  TbUsuarios,
} from '../types/agro';

const TABLE_NAME = 'tbUsuarios';

/**
 * Escapa comodines de LIKE/ILIKE para evitar coincidencias parciales o wildcard injection
 */
function escaparLikeExacto(valor: string): string {
  return valor.replace(/[\\%_]/g, '\\$&');
}

export async function listarUsuarios(): Promise<TbUsuarios[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('NomUsu', { ascending: true });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar el personal.'));
  }

  return (data ?? []) as TbUsuarios[];
}

export async function obtenerUsuarioPorCedula(
  cedUsuario: string
): Promise<TbUsuarios | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('CedUsuario', cedUsuario.trim())
    .maybeSingle();

  if (error) {
    throw new Error(sanitizarError(error, 'Error al consultar el usuario.'));
  }

  return (data as TbUsuarios | null) ?? null;
}

/**
 * Busca un usuario por coincidencia exacta de correo (insensible a mayúsculas/minúsculas)
 */
export async function obtenerUsuarioPorEmail(
  email: string
): Promise<TbUsuarios | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return null;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .ilike('emailUsu', escaparLikeExacto(cleanEmail))
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(sanitizarError(error, 'Error al verificar el usuario.'));
  }

  const usuario = (data as TbUsuarios | null) ?? null;
  if (!usuario || usuario.emailUsu?.trim().toLowerCase() !== cleanEmail) {
    return null;
  }

  return usuario;
}

/**
 * Crea el registro de personal y simultáneamente registra el correo y contraseña
 * en Supabase Auth sin cerrar la sesión del administrador actual.
 */
export async function crearUsuario(
  input: NuevoUsuarioInput
): Promise<TbUsuarios> {
  const { password, ...datosTabla } = input;
  const datosLimpios = {
    ...datosTabla,
    CedUsuario: datosTabla.CedUsuario.trim(),
    NomUsu: datosTabla.NomUsu.trim(),
    ApeUsu: datosTabla.ApeUsu.trim(),
    NumTelf: datosTabla.NumTelf.trim(),
    emailUsu: datosTabla.emailUsu.trim().toLowerCase(),
  };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([datosLimpios])
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo registrar el personal.'));
  }

  if (password && password.trim().length > 0) {
    const { error: authError } = await supabaseSinSesion.auth.signUp({
      email: datosLimpios.emailUsu,
      password: password.trim(),
      options: {
        data: {
          CedUsuario: datosLimpios.CedUsuario,
          NomUsu: datosLimpios.NomUsu,
          ApeUsu: datosLimpios.ApeUsu,
          TipUsu: datosLimpios.TipUsu,
        },
      },
    });

    if (authError) {
      throw new Error(
        `Personal guardado, pero no se pudo activar su acceso: ${sanitizarError(
          authError,
          'verifica el correo y contraseña.'
        )}`
      );
    }
  }

  return data as TbUsuarios;
}

export async function actualizarUsuario(
  cedUsuario: string,
  cambios: ActualizarUsuarioInput
): Promise<TbUsuarios> {
  const payload =
    cambios.emailUsu !== undefined
      ? { ...cambios, emailUsu: cambios.emailUsu.trim().toLowerCase() }
      : cambios;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq('CedUsuario', cedUsuario)
    .select()
    .single();

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo actualizar el registro del personal.')
    );
  }

  return data as TbUsuarios;
}

export async function eliminarUsuario(cedUsuario: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CedUsuario', cedUsuario);

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo eliminar el registro del personal.')
    );
  }
}
