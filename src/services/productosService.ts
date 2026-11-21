import { supabase } from '../lib/supabase';
import type {
  ActualizarProductoInput,
  NuevoProductoInput,
  TabProducto,
} from '../types/agro';

const TABLE_NAME = 'TabProducto';

const normalizarProducto = (raw: TabProducto): TabProducto => ({
  ...raw,
  CantProducto: Number(raw.CantProducto),
});

export async function listarProductos(): Promise<TabProducto[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('FechReg', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((item) => normalizarProducto(item as TabProducto));
}

export async function obtenerProductoPorCodigo(
  codProducto: string
): Promise<TabProducto | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('CodProducto', codProducto)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? normalizarProducto(data as TabProducto) : null;
}

export async function crearProducto(
  input: NuevoProductoInput
): Promise<TabProducto> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizarProducto(data as TabProducto);
}

export async function actualizarProducto(
  codProducto: string,
  cambios: ActualizarProductoInput
): Promise<TabProducto> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CodProducto', codProducto)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizarProducto(data as TabProducto);
}

export async function eliminarProducto(codProducto: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodProducto', codProducto);

  if (error) {
    throw new Error(error.message);
  }
}

