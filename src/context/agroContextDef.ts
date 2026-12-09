import { createContext } from 'react';
import type { Session } from '@supabase/supabase-js';
import type {
  ActualizarEmpresaInput,
  ActualizarEntregaInput,
  ActualizarInventarioInput,
  ActualizarLoteInput,
  ActualizarProductoInput,
  ActualizarTransportistaInput,
  ActualizarUsuarioInput,
  NuevaEmpresaInput,
  NuevaEntregaInput,
  NuevoInventarioInput,
  NuevoLoteInput,
  NuevoProductoInput,
  NuevoTransportistaInput,
  NuevoUsuarioInput,
  TbEmpresas,
  TbEntregas,
  TbInventario,
  TbLote,
  TbProducto,
  TbTransportistas,
  TbUsuarios,
} from '../types/agro';

export interface AgroDataContextValue {
  usuarios: TbUsuarios[];
  transportistas: TbTransportistas[];
  empresas: TbEmpresas[];
  productos: TbProducto[];
  lotes: TbLote[];
  inventario: TbInventario[];
  entregas: TbEntregas[];
  usuarioActual: TbUsuarios;
  session: Session | null;
  authLoading: boolean;
  loading: boolean;
  error: string | null;
  recargarDatos: () => Promise<void>;
  cerrarSesion: () => Promise<void>;
  // CRUD tbUsuarios
  agregarUsuario: (input: NuevoUsuarioInput) => Promise<void>;
  editarUsuario: (
    cedUsuario: string,
    cambios: ActualizarUsuarioInput
  ) => Promise<void>;
  borrarUsuario: (cedUsuario: string) => Promise<void>;
  // CRUD tbTransportistas
  agregarTransportista: (input: NuevoTransportistaInput) => Promise<void>;
  editarTransportista: (
    cedTranspor: string,
    cambios: ActualizarTransportistaInput
  ) => Promise<void>;
  borrarTransportista: (cedTranspor: string) => Promise<void>;
  // CRUD tbEmpresas
  agregarEmpresa: (input: NuevaEmpresaInput) => Promise<void>;
  editarEmpresa: (
    codDoc: string,
    cambios: ActualizarEmpresaInput
  ) => Promise<void>;
  borrarEmpresa: (codDoc: string) => Promise<void>;
  // CRUD tbProducto
  agregarProducto: (input: NuevoProductoInput) => Promise<void>;
  editarProducto: (
    codProd: string,
    cambios: ActualizarProductoInput
  ) => Promise<void>;
  borrarProducto: (codProd: string) => Promise<void>;
  // CRUD tbLote
  agregarLote: (input: NuevoLoteInput) => Promise<void>;
  editarLote: (codLot: string, cambios: ActualizarLoteInput) => Promise<void>;
  borrarLote: (codLot: string) => Promise<void>;
  // CRUD tbInventario
  agregarInventario: (input: NuevoInventarioInput) => Promise<void>;
  editarInventario: (
    codInv: string,
    cambios: ActualizarInventarioInput
  ) => Promise<void>;
  borrarInventario: (codInv: string) => Promise<void>;
  // CRUD tbEntregas
  registrarEntrega: (input: NuevaEntregaInput) => Promise<void>;
  editarEntrega: (
    codEntr: string,
    cambios: ActualizarEntregaInput
  ) => Promise<void>;
  borrarEntrega: (codEntr: string) => Promise<void>;
}

export const AgroDataContext = createContext<AgroDataContextValue | undefined>(
  undefined
);
