import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { fetchAgroTablas, supabase } from '../lib/supabase';
import { cerrarSesionSupabase } from '../services/authService';
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
} from '../services/usuariosService';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
} from '../services/productosService';
import {
  actualizarEntrega,
  crearEntrega,
  eliminarEntrega,
} from '../services/entregasService';
import { AgroDataContext } from './agroContextDef';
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

const FALLBACK_USUARIO: TabUsuario = {
  CedUsuario: 'V-00000000',
  NombUsuario: 'Usuario',
  ApeUsuario: 'Activo',
  TlfUsuario: '',
  EmailUsuario: '',
  TipUsuario: 'A',
};

export function AgroDataProvider({ children }: { children: ReactNode }) {
  const [usuarios, setUsuarios] = useState<TabUsuario[]>([]);
  const [productos, setProductos] = useState<TabProducto[]>([]);
  const [entregas, setEntregas] = useState<TabEntregas[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Vincula el usuario autenticado en Supabase Auth con TabUsuario por EmailUsuario
  const usuarioAutenticado = session?.user?.email
    ? usuarios.find(
        (u) =>
          u.EmailUsuario?.toLowerCase() === session.user.email?.toLowerCase()
      )
    : undefined;

  const usuarioActual: TabUsuario = usuarioAutenticado ??
    usuarios[0] ?? {
      ...FALLBACK_USUARIO,
      EmailUsuario: session?.user?.email ?? '',
      NombUsuario: session?.user?.email?.split('@')[0] ?? 'Administrador',
      ApeUsuario: '',
    };

  const recargarDatos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAgroTablas();
      setError(res.error);
      setUsuarios(res.usuarios);
      setProductos(res.productos);
      setEntregas(res.entregas);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al conectar con Supabase'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });

    fetchAgroTablas()
      .then((res) => {
        if (!active) return;
        setError(res.error);
        setUsuarios(res.usuarios);
        setProductos(res.productos);
        setEntregas(res.entregas);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Error al conectar con Supabase'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const cerrarSesion = async () => {
    await cerrarSesionSupabase();
    setSession(null);
  };

  // ======================== CRUD TabUsuario ========================
  const agregarUsuario = async (input: NuevoUsuarioInput) => {
    setError(null);
    try {
      const creado = await crearUsuario(input);
      setUsuarios((prev) => [creado, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear usuario');
      throw err;
    }
  };

  const editarUsuario = async (
    cedUsuario: string,
    cambios: ActualizarUsuarioInput
  ) => {
    setError(null);
    try {
      const actualizado = await actualizarUsuario(cedUsuario, cambios);
      setUsuarios((prev) =>
        prev.map((u) => (u.CedUsuario === cedUsuario ? actualizado : u))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al actualizar usuario'
      );
      throw err;
    }
  };

  const borrarUsuario = async (cedUsuario: string) => {
    setError(null);
    try {
      await eliminarUsuario(cedUsuario);
      setUsuarios((prev) => prev.filter((u) => u.CedUsuario !== cedUsuario));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al eliminar usuario'
      );
      throw err;
    }
  };

  // ======================== CRUD TabProducto ========================
  const agregarProducto = async (input: NuevoProductoInput) => {
    setError(null);
    try {
      const creado = await crearProducto(input);
      setProductos((prev) => [creado, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear producto');
      throw err;
    }
  };

  const editarProducto = async (
    codProducto: string,
    cambios: ActualizarProductoInput
  ) => {
    setError(null);
    try {
      const actualizado = await actualizarProducto(codProducto, cambios);
      setProductos((prev) =>
        prev.map((p) => (p.CodProducto === codProducto ? actualizado : p))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al actualizar producto'
      );
      throw err;
    }
  };

  const borrarProducto = async (codProducto: string) => {
    setError(null);
    try {
      await eliminarProducto(codProducto);
      setProductos((prev) =>
        prev.filter((p) => p.CodProducto !== codProducto)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al eliminar producto'
      );
      throw err;
    }
  };

  // ======================== CRUD TabEntregas ========================
  const registrarEntrega = async (input: NuevaEntregaInput) => {
    setError(null);
    try {
      const creada = await crearEntrega(input);
      setEntregas((prev) => [creada, ...prev]);

      // Descontar automáticamente del stock de TabProducto
      const productoActual = productos.find(
        (p) => p.CodProducto === input.CodProducto
      );
      if (productoActual) {
        const nuevoStock = Math.max(
          0,
          Number((productoActual.CantProducto - input.CantEntrega).toFixed(2))
        );
        const prodActualizado = await actualizarProducto(input.CodProducto, {
          CantProducto: nuevoStock,
        });
        setProductos((prev) =>
          prev.map((p) =>
            p.CodProducto === input.CodProducto ? prodActualizado : p
          )
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al registrar entrega'
      );
      throw err;
    }
  };

  const editarEntrega = async (
    codEntregas: string,
    cambios: ActualizarEntregaInput
  ) => {
    setError(null);
    try {
      const actualizada = await actualizarEntrega(codEntregas, cambios);
      setEntregas((prev) =>
        prev.map((e) => (e.CodEntregas === codEntregas ? actualizada : e))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al actualizar entrega'
      );
      throw err;
    }
  };

  const borrarEntrega = async (codEntregas: string) => {
    setError(null);
    try {
      await eliminarEntrega(codEntregas);
      setEntregas((prev) =>
        prev.filter((e) => e.CodEntregas !== codEntregas)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al eliminar entrega'
      );
      throw err;
    }
  };

  return (
    <AgroDataContext.Provider
      value={{
        usuarios,
        productos,
        entregas,
        usuarioActual,
        session,
        authLoading,
        loading,
        error,
        recargarDatos,
        cerrarSesion,
        agregarUsuario,
        editarUsuario,
        borrarUsuario,
        agregarProducto,
        editarProducto,
        borrarProducto,
        registrarEntrega,
        editarEntrega,
        borrarEntrega,
      }}
    >
      {children}
    </AgroDataContext.Provider>
  );
}
