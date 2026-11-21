import { createContext } from 'react';
import type { Session } from '@supabase/supabase-js';
import type {
  ActualizarEntregaInput,
  ActualizarProductoInput,
  ActualizarUsuarioInput,
  NuevaEntregaInput,
  NuevoProductoInput,
  NuevoUsuarioInput,
  TabEntregas,
  TabProducto,
  TabUsuario,
} from '../types/agro';

export interface AgroDataContextValue {
  usuarios: TabUsuario[];
  productos: TabProducto[];
  entregas: TabEntregas[];
  usuarioActual: TabUsuario;
  session: Session | null;
  authLoading: boolean;
  loading: boolean;
  error: string | null;
  recargarDatos: () => Promise<void>;
  cerrarSesion: () => Promise<void>;
  // CRUD TabUsuario
  agregarUsuario: (input: NuevoUsuarioInput) => Promise<void>;
  editarUsuario: (cedUsuario: string, cambios: ActualizarUsuarioInput) => Promise<void>;
  borrarUsuario: (cedUsuario: string) => Promise<void>;
  // CRUD TabProducto
  agregarProducto: (input: NuevoProductoInput) => Promise<void>;
  editarProducto: (codProducto: string, cambios: ActualizarProductoInput) => Promise<void>;
  borrarProducto: (codProducto: string) => Promise<void>;
  // CRUD TabEntregas
  registrarEntrega: (input: NuevaEntregaInput) => Promise<void>;
  editarEntrega: (codEntregas: string, cambios: ActualizarEntregaInput) => Promise<void>;
  borrarEntrega: (codEntregas: string) => Promise<void>;
}

export const AgroDataContext = createContext<AgroDataContextValue | undefined>(
  undefined
);
