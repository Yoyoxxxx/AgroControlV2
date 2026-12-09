import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarTransportistaInput,
  NuevoTransportistaInput,
  TbTransportistas,
} from '../types/agro';

const TABLE_NAME = 'tbTransportistas';

export async function listarTransportistas(): Promise<TbTransportistas[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('NomTransp', { ascending: true });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar transportistas.'));
  }

  return (data ?? []) as TbTransportistas[];
}

export async function crearTransportista(
  input: NuevoTransportistaInput
): Promise<TbTransportistas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo registrar el transportista.')
    );
  }

  return data as TbTransportistas;
}

export async function actualizarTransportista(
  cedTranspor: string,
  cambios: ActualizarTransportistaInput
): Promise<TbTransportistas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CedTranspor', cedTranspor)
    .select()
    .single();

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo actualizar el transportista.')
    );
  }

  return data as TbTransportistas;
}

export async function eliminarTransportista(
  cedTranspor: string
): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CedTranspor', cedTranspor);

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo eliminar el transportista.')
    );
  }
}
