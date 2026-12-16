/**
 * Extrae el mensaje y código de cualquier error (Error estándar, PostgrestError, AuthError o string)
 */
function extraerTextoError(err: unknown): { message: string; code: string } {
  if (err instanceof Error) {
    return { message: err.message, code: '' };
  }
  if (typeof err === 'string') {
    return { message: err, code: '' };
  }
  if (typeof err === 'object' && err !== null) {
    const obj = err as {
      message?: unknown;
      details?: unknown;
      hint?: unknown;
      code?: unknown;
    };
    const parts = [obj.message, obj.details, obj.hint]
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
    const code = typeof obj.code === 'string' ? obj.code : '';
    return { message: parts.join(' — '), code };
  }
  return { message: '', code: '' };
}

/**
 * Traduce errores técnicos de Supabase / PostgreSQL a mensajes seguros y comprensibles
 * sin exponer nombres internos de tablas, columnas o restricciones de base de datos.
 */
export function sanitizarError(
  err: unknown,
  fallback = 'Ocurrió un error al procesar la solicitud. Intenta nuevamente.'
): string {
  const { message: raw, code } = extraerTextoError(err);
  const lower = `${raw} ${code}`.toLowerCase();

  if (!raw && !code) return fallback;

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
    code === '23505' ||
    lower.includes('duplicate key') ||
    lower.includes('unique constraint')
  ) {
    return 'Ya existe un registro con ese código. Usa un código diferente.';
  }
  if (
    code === '23503' ||
    lower.includes('foreign key constraint') ||
    lower.includes('violates foreign key')
  ) {
    return 'No se puede completar la operación porque el registro está vinculado a datos inexistentes o activos.';
  }
  if (
    code === '22P02' ||
    lower.includes('invalid input syntax for type uuid')
  ) {
    return 'El código ingresado no coincide con el tipo de dato en la base de datos (UUID). Ejecuta el script SQL para convertir la columna a texto.';
  }
  if (code === '23502' || lower.includes('not-null constraint')) {
    return 'Faltan campos obligatorios por completar.';
  }
  if (
    code === '42501' ||
    lower.includes('row-level security') ||
    lower.includes('permission denied')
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

  return raw || fallback;
}
