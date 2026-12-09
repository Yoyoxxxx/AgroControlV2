import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarProductoInput,
  NuevoProductoInput,
  TbProducto,
} from '../types/agro';

const TABLE_NAME = 'tbProducto';

export async function listarProductos(): Promise<TbProducto[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('FecReg', { ascending: false });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar productos.'));
  }

  return (data ?? []) as TbProducto[];
}

export async function obtenerProductoPorCodigo(
  codProd: string
): Promise<TbProducto | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('CodProd', codProd)
    .maybeSingle();

  if (error) {
    throw new Error(sanitizarError(error, 'Error al consultar el producto.'));
  }

  return (data as TbProducto | null) ?? null;
}

export async function crearProducto(
  input: NuevoProductoInput
): Promise<TbProducto> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo registrar el producto.'));
  }

  return data as TbProducto;
}

export async function actualizarProducto(
  codProd: string,
  cambios: ActualizarProductoInput
): Promise<TbProducto> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CodProd', codProd)
    .select()
    .single();

  if (error) {
    throw new Error(
      sanitizarError(error, 'No se pudo actualizar el producto.')
    );
  }

  return data as TbProducto;
}

export async function eliminarProducto(codProd: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodProd', codProd);

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo eliminar el producto.'));
  }
}
