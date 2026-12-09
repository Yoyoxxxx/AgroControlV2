import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarInventarioInput,
  NuevoInventarioInput,
  TbInventario,
} from '../types/agro';

const TABLE_NAME = 'tbInventario';

const normalizarInventario = (raw: TbInventario): TbInventario => ({
  ...raw,
  CantPro: String(raw.CantPro ?? '0'),
});

export async function listarInventario(): Promise<TbInventario[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('FecReg', { ascending: false });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar inventario.'));
  }

  return (data ?? []).map((item) => normalizarInventario(item as TbInventario));
}

export async function crearInventario(
  input: NuevoInventarioInput
): Promise<TbInventario> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([{ ...input, CantPro: String(input.CantPro) }])
    .select()
    .single();

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo registrar el inventario.')
    );
  }

  return normalizarInventario(data as TbInventario);
}

export async function actualizarInventario(
  codInv: string,
  cambios: ActualizarInventarioInput
): Promise<TbInventario> {
  const payload =
    cambios.CantPro !== undefined
      ? { ...cambios, CantPro: String(cambios.CantPro) }
      : cambios;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq('CodInv', codInv)
    .select()
    .single();

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo actualizar el inventario.')
    );
  }

  return normalizarInventario(data as TbInventario);
}

export async function eliminarInventario(codInv: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodInv', codInv);

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo eliminar el registro de inventario.')
    );
  }
}
