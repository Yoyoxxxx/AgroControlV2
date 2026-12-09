export type TipoUsuario = 'A' | 'O' | 'S' | string;
export type EstadoRegistro = 'A' | 'I' | string;
export type EstadoEntrega = 'P' | 'T' | 'E' | 'C' | string;

/**
 * Tabla `tbUsuarios` en Supabase
 */
export interface TbUsuarios {
  CedUsuario: string; // PK - text
  NomUsu: string; // text
  ApeUsu: string; // text
  NumTelf: string; // text
  emailUsu: string; // text
  TipUsu: TipoUsuario; // varchar
  FechReg?: string; // timetz
}

export type NuevoUsuarioInput = TbUsuarios & {
  password?: string;
};
export type ActualizarUsuarioInput = Partial<Omit<TbUsuarios, 'CedUsuario'>>;

/**
 * Tabla `tbTransportistas` en Supabase
 */
export interface TbTransportistas {
  CedTranspor: string; // PK - text
  NomTransp: string; // text
  stsTran: EstadoRegistro; // varchar ('A' Activo, 'I' Inactivo)
  FecCrea?: string; // timestamptz
}

export type NuevoTransportistaInput = TbTransportistas;
export type ActualizarTransportistaInput = Partial<
  Omit<TbTransportistas, 'CedTranspor'>
>;

/**
 * Tabla `tbEmpresas` en Supabase
 */
export interface TbEmpresas {
  CodDoc: string; // PK - text (RIF / Documento)
  NomEmp: string; // text
  stsEmp: EstadoRegistro; // varchar ('A' Activa, 'I' Inactiva)
  FecCrea?: string; // timestamptz
}

export type NuevaEmpresaInput = TbEmpresas;
export type ActualizarEmpresaInput = Partial<Omit<TbEmpresas, 'CodDoc'>>;

/**
 * Tabla `tbProducto` en Supabase
 */
export interface TbProducto {
  CodProd: string; // PK - uuid
  NomProd: string; // text
  TipMed: string; // text
  FecReg?: string; // timestamptz
}

export type NuevoProductoInput = Omit<TbProducto, 'CodProd'> & {
  CodProd?: string;
};
export type ActualizarProductoInput = Partial<Omit<TbProducto, 'CodProd'>>;

/**
 * Tabla `tbLote` en Supabase
 */
export interface TbLote {
  CodLot: string; // PK - uuid
  CodProd: string; // FK -> tbProducto.CodProd (uuid)
  NomProd: string; // text
  LotTam: number; // numeric
  FecReg?: string; // timestamptz
}

export type NuevoLoteInput = Omit<TbLote, 'CodLot'> & {
  CodLot?: string;
};
export type ActualizarLoteInput = Partial<Omit<TbLote, 'CodLot'>>;

/**
 * Tabla `tbInventario` en Supabase
 */
export interface TbInventario {
  CodInv: string; // PK - uuid
  CedUsuario: string; // FK -> tbUsuarios.CedUsuario (text)
  CodLot: string; // FK -> tbLote.CodLot (uuid)
  CantPro: string; // text (almacenado como texto numérico en BD)
  FecReg?: string; // timestamptz
}

export type NuevoInventarioInput = Omit<TbInventario, 'CodInv'> & {
  CodInv?: string;
};
export type ActualizarInventarioInput = Partial<Omit<TbInventario, 'CodInv'>>;

/**
 * Tabla `tbEntregas` en Supabase
 */
export interface TbEntregas {
  CodEntr: string; // PK - uuid
  CedUsuario: string; // FK -> tbUsuarios.CedUsuario (text)
  CedTranspor: string; // FK -> tbTransportistas.CedTranspor (text)
  CodProd: string; // FK -> tbProducto.CodProd (uuid)
  CodDoc: string; // FK -> tbEmpresas.CodDoc (text)
  CodInv: string; // FK -> tbInventario.CodInv (uuid)
  CantEntr: number; // numeric
  FecEntr: string; // date (YYYY-MM-DD)
  HoraEntr: string; // time (HH:MM:SS)
  stsEntre: EstadoEntrega; // varchar ('P' Pendiente, 'T' En Tránsito, 'E' Entregada, 'C' Cancelada)
  FecCrea?: string; // timestamptz
}

export type NuevaEntregaInput = Omit<TbEntregas, 'CodEntr'> & {
  CodEntr?: string;
};
export type ActualizarEntregaInput = Partial<Omit<TbEntregas, 'CodEntr'>>;

/**
 * Utilidad para interpretar CantPro (text en tbInventario) como número seguro
 */
export function parseCantidadInventario(
  cantPro: string | number | null | undefined
): number {
  if (typeof cantPro === 'number') return Number.isFinite(cantPro) ? cantPro : 0;
  if (!cantPro) return 0;
  const parsed = Number(String(cantPro).replace(',', '.').trim());
  return Number.isFinite(parsed) ? parsed : 0;
}
