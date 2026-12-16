import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { fetchAgroTablas, supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import { cerrarSesionSupabase } from '../services/authService';
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
} from '../services/usuariosService';
import {
  actualizarTransportista,
  crearTransportista,
  eliminarTransportista,
} from '../services/transportistasService';
import {
  actualizarEmpresa,
  crearEmpresa,
  eliminarEmpresa,
} from '../services/empresasService';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
} from '../services/productosService';
import {
  actualizarLote,
  crearLote,
  eliminarLote,
} from '../services/lotesService';
import {
  actualizarInventario,
  crearInventario,
  eliminarInventario,
} from '../services/inventarioService';
import {
  actualizarEntrega,
  crearEntrega,
  eliminarEntrega,
} from '../services/entregasService';
import { AgroDataContext } from './agroContextDef';
import {
  parseCantidadInventario,
  type ActualizarEmpresaInput,
  type ActualizarEntregaInput,
  type ActualizarInventarioInput,
  type ActualizarLoteInput,
  type ActualizarProductoInput,
  type ActualizarTransportistaInput,
  type ActualizarUsuarioInput,
  type NuevaEmpresaInput,
  type NuevaEntregaInput,
  type NuevoInventarioInput,
  type NuevoLoteInput,
  type NuevoProductoInput,
  type NuevoTransportistaInput,
  type NuevoUsuarioInput,
  type TbEmpresas,
  type TbEntregas,
  type TbInventario,
  type TbLote,
  type TbProducto,
  type TbTransportistas,
  type TbUsuarios,
} from '../types/agro';

const FALLBACK_USUARIO: TbUsuarios = {
  CedUsuario: '',
  NomUsu: 'Usuario',
  ApeUsu: '',
  NumTelf: '',
  emailUsu: '',
  TipUsu: 'O',
};

export function AgroDataProvider({ children }: { children: ReactNode }) {
  const [usuarios, setUsuarios] = useState<TbUsuarios[]>([]);
  const [transportistas, setTransportistas] = useState<TbTransportistas[]>([]);
  const [empresas, setEmpresas] = useState<TbEmpresas[]>([]);
  const [productos, setProductos] = useState<TbProducto[]>([]);
  const [lotes, setLotes] = useState<TbLote[]>([]);
  const [inventario, setInventario] = useState<TbInventario[]>([]);
  const [entregas, setEntregas] = useState<TbEntregas[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const limpiarDatos = useCallback(() => {
    setUsuarios([]);
    setTransportistas([]);
    setEmpresas([]);
    setProductos([]);
    setLotes([]);
    setInventario([]);
    setEntregas([]);
    setError(null);
  }, []);

  // Vincula únicamente el usuario autenticado por correo (sin suplantar con usuarios[0])
  const usuarioAutenticado = session?.user?.email
    ? usuarios.find(
        (u) =>
          u.emailUsu?.trim().toLowerCase() ===
          session.user.email?.trim().toLowerCase()
      )
    : undefined;

  const meta = session?.user?.user_metadata as
    | Partial<Pick<TbUsuarios, 'CedUsuario' | 'NomUsu' | 'ApeUsu' | 'TipUsu'>>
    | undefined;

  const usuarioActual: TbUsuarios = usuarioAutenticado ?? {
    ...FALLBACK_USUARIO,
    CedUsuario: meta?.CedUsuario ?? '',
    NomUsu: meta?.NomUsu ?? session?.user?.email?.split('@')[0] ?? 'Usuario',
    ApeUsu: meta?.ApeUsu ?? '',
    emailUsu: session?.user?.email ?? '',
    TipUsu: meta?.TipUsu ?? 'O',
  };

  const recargarDatos = useCallback(async () => {
    if (!session) {
      limpiarDatos();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetchAgroTablas();
      setError(res.error);
      setUsuarios(res.usuarios);
      setTransportistas(res.transportistas);
      setEmpresas(res.empresas);
      setProductos(res.productos);
      setLotes(res.lotes);
      setInventario(res.inventario);
      setEntregas(res.entregas);
    } catch (err) {
      setError(sanitizarError(err, 'No se pudieron sincronizar los datos.'));
    } finally {
      setLoading(false);
    }
  }, [session, limpiarDatos]);

  // 1. Escuchar el ciclo de vida de la sesión de Supabase Auth
  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        if (data.session) {
          setLoading(true);
        } else {
          limpiarDatos();
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) {
        setLoading(true);
      } else {
        limpiarDatos();
        setLoading(false);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [limpiarDatos]);

  // 2. Cargar datos ÚNICAMENTE cuando exista una sesión autenticada
  useEffect(() => {
    if (!session) return;

    let active = true;
    fetchAgroTablas()
      .then((res) => {
        if (!active) return;
        setError(res.error);
        setUsuarios(res.usuarios);
        setTransportistas(res.transportistas);
        setEmpresas(res.empresas);
        setProductos(res.productos);
        setLotes(res.lotes);
        setInventario(res.inventario);
        setEntregas(res.entregas);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(sanitizarError(err, 'No se pudieron cargar los datos.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session]);

  const cerrarSesion = async () => {
    await cerrarSesionSupabase();
    setSession(null);
    limpiarDatos();
  };

  // ======================== CRUD Usuarios ========================
  const agregarUsuario = async (input: NuevoUsuarioInput) => {
    setError(null);
    try {
      const creado = await crearUsuario(input);
      setUsuarios((prev) => [creado, ...prev]);
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar el personal.');
      setError(msg);
      throw new Error(msg);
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
      const msg = sanitizarError(err, 'No se pudo actualizar el personal.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarUsuario = async (cedUsuario: string) => {
    setError(null);
    if (
      usuarioAutenticado &&
      usuarioAutenticado.CedUsuario === cedUsuario
    ) {
      const msg = 'No puedes eliminar tu propia cuenta mientras tienes sesión activa.';
      setError(msg);
      throw new Error(msg);
    }
    try {
      await eliminarUsuario(cedUsuario);
      setUsuarios((prev) => prev.filter((u) => u.CedUsuario !== cedUsuario));
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar el personal.');
      setError(msg);
      throw new Error(msg);
    }
  };

  // ======================== CRUD Transportistas ========================
  const agregarTransportista = async (input: NuevoTransportistaInput) => {
    setError(null);
    try {
      const creado = await crearTransportista(input);
      setTransportistas((prev) => [creado, ...prev]);
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar el transportista.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const editarTransportista = async (
    cedTranspor: string,
    cambios: ActualizarTransportistaInput
  ) => {
    setError(null);
    try {
      const actualizado = await actualizarTransportista(cedTranspor, cambios);
      setTransportistas((prev) =>
        prev.map((t) => (t.CedTranspor === cedTranspor ? actualizado : t))
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo actualizar el transportista.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarTransportista = async (cedTranspor: string) => {
    setError(null);
    try {
      await eliminarTransportista(cedTranspor);
      setTransportistas((prev) =>
        prev.filter((t) => t.CedTranspor !== cedTranspor)
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar el transportista.');
      setError(msg);
      throw new Error(msg);
    }
  };

  // ======================== CRUD Empresas ========================
  const agregarEmpresa = async (input: NuevaEmpresaInput) => {
    setError(null);
    try {
      const creada = await crearEmpresa(input);
      setEmpresas((prev) => [creada, ...prev]);
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar la empresa.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const editarEmpresa = async (
    codDoc: string,
    cambios: ActualizarEmpresaInput
  ) => {
    setError(null);
    try {
      const actualizada = await actualizarEmpresa(codDoc, cambios);
      setEmpresas((prev) =>
        prev.map((e) => (e.CodDoc === codDoc ? actualizada : e))
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo actualizar la empresa.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarEmpresa = async (codDoc: string) => {
    setError(null);
    try {
      await eliminarEmpresa(codDoc);
      setEmpresas((prev) => prev.filter((e) => e.CodDoc !== codDoc));
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar la empresa.');
      setError(msg);
      throw new Error(msg);
    }
  };

  // ======================== CRUD Productos ========================
  const agregarProducto = async (input: NuevoProductoInput) => {
    setError(null);
    try {
      const creado = await crearProducto(input);
      setProductos((prev) => [creado, ...prev]);
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar el producto.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const editarProducto = async (
    codProd: string,
    cambios: ActualizarProductoInput
  ) => {
    setError(null);
    try {
      const actualizado = await actualizarProducto(codProd, cambios);
      setProductos((prev) =>
        prev.map((p) => (p.CodProd === codProd ? actualizado : p))
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo actualizar el producto.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarProducto = async (codProd: string) => {
    setError(null);
    try {
      await eliminarProducto(codProd);
      setProductos((prev) => prev.filter((p) => p.CodProd !== codProd));
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar el producto.');
      setError(msg);
      throw new Error(msg);
    }
  };

  // ======================== CRUD Lotes ========================
  const agregarLote = async (input: NuevoLoteInput) => {
    setError(null);
    try {
      const creado = await crearLote(input);
      setLotes((prev) => [creado, ...prev]);
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar el lote.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const editarLote = async (codLot: string, cambios: ActualizarLoteInput) => {
    setError(null);
    try {
      const actualizado = await actualizarLote(codLot, cambios);
      setLotes((prev) =>
        prev.map((l) => (l.CodLot === codLot ? actualizado : l))
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo actualizar el lote.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarLote = async (codLot: string) => {
    setError(null);
    try {
      await eliminarLote(codLot);
      setLotes((prev) => prev.filter((l) => l.CodLot !== codLot));
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar el lote.');
      setError(msg);
      throw new Error(msg);
    }
  };

  // ======================== CRUD Inventario ========================
  const agregarInventario = async (input: NuevoInventarioInput) => {
    setError(null);
    try {
      const creado = await crearInventario(input);
      setInventario((prev) => [creado, ...prev]);
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar el inventario.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const editarInventario = async (
    codInv: string,
    cambios: ActualizarInventarioInput
  ) => {
    setError(null);
    try {
      const actualizado = await actualizarInventario(codInv, cambios);
      setInventario((prev) =>
        prev.map((inv) => (inv.CodInv === codInv ? actualizado : inv))
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo actualizar el inventario.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarInventario = async (codInv: string) => {
    setError(null);
    try {
      await eliminarInventario(codInv);
      setInventario((prev) => prev.filter((inv) => inv.CodInv !== codInv));
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar el inventario.');
      setError(msg);
      throw new Error(msg);
    }
  };

  // ======================== CRUD Entregas ========================
  const registrarEntrega = async (input: NuevaEntregaInput) => {
    setError(null);
    try {
      const invActual = inventario.find((i) => i.CodInv === input.CodInv);
      if (invActual) {
        const disponible = parseCantidadInventario(invActual.CantPro);
        if (input.CantEntr > disponible) {
          throw new Error(
            `La cantidad solicitada (${input.CantEntr}) supera el stock disponible (${disponible}).`
          );
        }
      }

      const creada = await crearEntrega(input);
      setEntregas((prev) => [creada, ...prev]);

      // Descontar automáticamente del stock de inventario
      if (invActual) {
        const cantActual = parseCantidadInventario(invActual.CantPro);
        const nuevoStock = Math.max(
          0,
          Number((cantActual - input.CantEntr).toFixed(2))
        );
        const invActualizado = await actualizarInventario(input.CodInv, {
          CantPro: String(nuevoStock),
        });
        setInventario((prev) =>
          prev.map((i) => (i.CodInv === input.CodInv ? invActualizado : i))
        );
      }
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo registrar la entrega.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const editarEntrega = async (
    codEntr: string,
    cambios: ActualizarEntregaInput
  ) => {
    setError(null);
    try {
      const actualizada = await actualizarEntrega(codEntr, cambios);
      setEntregas((prev) =>
        prev.map((e) => (e.CodEntr === codEntr ? actualizada : e))
      );
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo actualizar la entrega.');
      setError(msg);
      throw new Error(msg);
    }
  };

  const borrarEntrega = async (codEntr: string) => {
    setError(null);
    try {
      await eliminarEntrega(codEntr);
      setEntregas((prev) => prev.filter((e) => e.CodEntr !== codEntr));
    } catch (err) {
      const msg = sanitizarError(err, 'No se pudo eliminar la entrega.');
      setError(msg);
      throw new Error(msg);
    }
  };

  return (
    <AgroDataContext.Provider
      value={{
        usuarios,
        transportistas,
        empresas,
        productos,
        lotes,
        inventario,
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
        agregarTransportista,
        editarTransportista,
        borrarTransportista,
        agregarEmpresa,
        editarEmpresa,
        borrarEmpresa,
        agregarProducto,
        editarProducto,
        borrarProducto,
        agregarLote,
        editarLote,
        borrarLote,
        agregarInventario,
        editarInventario,
        borrarInventario,
        registrarEntrega,
        editarEntrega,
        borrarEntrega,
      }}
    >
      {children}
    </AgroDataContext.Provider>
  );
}
