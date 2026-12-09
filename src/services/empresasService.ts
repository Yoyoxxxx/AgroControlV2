import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarEmpresaInput,
  NuevaEmpresaInput,
  TbEmpresas,
} from '../types/agro';

const TABLE_NAME = 'tbEmpresas';

export async function listarEmpresas(): Promise<TbEmpresas[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('NomEmp', { ascending: true });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar empresas.'));
  }

  return (data ?? []) as TbEmpresas[];
}

export async function crearEmpresa(
  input: NuevaEmpresaInput
): Promise<TbEmpresas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo registrar la empresa.'));
  }

  return data as TbEmpresas;
}

export async function actualizarEmpresa(
  codDoc: string,
  cambios: ActualizarEmpresaInput
): Promise<TbEmpresas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CodDoc', codDoc)
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo actualizar la empresa.'));
  }

  return data as TbEmpresas;
}

export async function eliminarEmpresa(codDoc: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodDoc', codDoc);

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo eliminar la empresa.'));
  }
}
