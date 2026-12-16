/**
 * Traduce errores técnicos de Supabase / PostgreSQL a mensajes seguros y comprensibles
 * sin exponer nombres internos de tablas, columnas o restricciones de base de datos.
 */
export function sanitizarError(
  err: unknown,
  fallback = 'Ocurrió un error al procesar la solicitud. Intenta nuevamente.'
): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
      ? err
      : '';

  const lower = raw.toLowerCase();

  if (!raw) return fallback;

  // Errores de autenticación
  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid_credentials')
  ) {
    return 'Correo electrónico o contraseña incorrectos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Tu cuenta requiere confirmación por correo electrónico antes de iniciar sesión.';
  }
  if (lower.includes('user already registered')) {
    return 'Esta cuenta ya fue activada anteriormente. Inicia sesión con tu contraseña.';
  }
  if (lower.includes('password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.';
  }

  // Errores de base de datos (PostgreSQL / PostgREST)
  if (
    lower.includes('duplicate key') ||
    lower.includes('unique constraint') ||
    lower.includes('23505')
  ) {
    return 'Ya existe un registro con ese identificador o código.';
  }
  if (
    lower.includes('foreign key constraint') ||
    lower.includes('violates foreign key') ||
    lower.includes('23503')
  ) {
    return 'No se puede completar la operación porque este registro está vinculado a otros datos activos.';
  }
  if (lower.includes('invalid input syntax for type uuid')) {
    return 'El formato del código no es compatible con el tipo de dato en base de datos (UUID). Si usas códigos manuales, cambia la columna a texto en Supabase.';
  }
  if (lower.includes('not-null constraint') || lower.includes('23502')) {
    return 'Faltan campos obligatorios por completar.';
  }
  if (
    lower.includes('row-level security') ||
    lower.includes('permission denied') ||
    lower.includes('42501')
  ) {
    return 'No tienes permisos suficientes para realizar esta acción.';
  }
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed')
  ) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
  }

  // Evitar filtrar nombres internos de tablas o esquemas SQL
  if (
    /\btb[a-z]+\b/i.test(raw) ||
    /\bpublic\./i.test(raw) ||
    /\bschema\b/i.test(raw) ||
    /\brelation\b/i.test(raw) ||
    /\bcolumn\b/i.test(raw)
  ) {
    return fallback;
  }

  return raw;
}
