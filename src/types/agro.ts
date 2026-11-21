export type TipoUsuario = 'A' | 'O' | 'S' | string;

/**
 * Tabla `TabUsuario` en Supabase
 */
export interface TabUsuario {
  CedUsuario: string; // PK - text
  NombUsuario: string; // text
  ApeUsuario: string; // text
  TlfUsuario: string; // text
  EmailUsuario: string; // text
  TipUsuario: TipoUsuario; // varchar
  FechReg?: string; // timetz
}

export type NuevoUsuarioInput = Omit<TabUsuario, 'FechReg'> & {
  password?: string;
};
export type ActualizarUsuarioInput = Partial<Omit<TabUsuario, 'CedUsuario' | 'FechReg'>>;

/**
 * Tabla `TabProducto` en Supabase
 */
export interface TabProducto {
  CodProducto: string; // PK - uuid
  CedUsuario: string; // text (FK -> TabUsuario.CedUsuario)
  NombProducto: string; // text
  CantProducto: number; // numeric
  MedProducto: string; // text
  FechReg?: string; // timestamptz
}

export type NuevoProductoInput = Omit<TabProducto, 'CodProducto' | 'FechReg'>;
export type ActualizarProductoInput = Partial<Omit<TabProducto, 'CodProducto' | 'FechReg'>>;

/**
 * Tabla `TabEntregas` en Supabase
 */
export interface TabEntregas {
  CodEntregas: string; // PK - uuid
  CodProducto: string; // FK -> TabProducto.CodProducto (uuid)
  CedUsuario: string; // FK -> TabUsuario.CedUsuario (text)
  CantEntrega: number; // numeric
  NombTransporte: string; // text
  CedTransporte: string; // text
  FechEntrega: string; // timestamptz
  NombRecib: string; // text
  CedRecib: string; // text
  FechReg?: string; // timestamptz
}

export type NuevaEntregaInput = Omit<TabEntregas, 'CodEntregas' | 'FechReg'>;
export type ActualizarEntregaInput = Partial<Omit<TabEntregas, 'CodEntregas' | 'FechReg'>>;
