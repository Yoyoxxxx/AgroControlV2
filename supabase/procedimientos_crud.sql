-- =============================================================================
-- SCRIPT COMPLETO PARA EJECUTAR EN EL "SQL EDITOR" DE SUPABASE
-- Configura: Valores por defecto, Políticas RLS y Procedimientos CRUD
-- Tablas: "TabUsuario", "TabProducto", "TabEntregas"
-- =============================================================================

-- -----------------------------------------------------------------------------
-- PASO 0: Eliminar cualquier trigger sobre auth.users que bloquee crear usuarios
-- -----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_vincular_auth_tab_usuario ON auth.users;
DROP FUNCTION IF EXISTS public.fn_vincular_auth_con_tab_usuario();

-- -----------------------------------------------------------------------------
-- PASO 1: Asegurar valores automáticos (UUID y Fechas de registro)
-- -----------------------------------------------------------------------------
ALTER TABLE public."TabProducto"
  ALTER COLUMN "CodProducto" SET DEFAULT gen_random_uuid(),
  ALTER COLUMN "FechReg" SET DEFAULT NOW();

ALTER TABLE public."TabEntregas"
  ALTER COLUMN "CodEntregas" SET DEFAULT gen_random_uuid(),
  ALTER COLUMN "FechReg" SET DEFAULT NOW();

ALTER TABLE public."TabUsuario"
  ALTER COLUMN "FechReg" SET DEFAULT CURRENT_TIME;

-- -----------------------------------------------------------------------------
-- PASO 2: Configurar RLS (Row Level Security) y Políticas de Acceso
-- Permite realizar SELECT, INSERT, UPDATE y DELETE desde la aplicación web
-- -----------------------------------------------------------------------------
ALTER TABLE public."TabUsuario" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TabProducto" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TabEntregas" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Acceso completo TabUsuario" ON public."TabUsuario";
DROP POLICY IF EXISTS "Acceso completo TabProducto" ON public."TabProducto";
DROP POLICY IF EXISTS "Acceso completo TabEntregas" ON public."TabEntregas";

CREATE POLICY "Acceso completo TabUsuario"
  ON public."TabUsuario"
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Acceso completo TabProducto"
  ON public."TabProducto"
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Acceso completo TabEntregas"
  ON public."TabEntregas"
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

GRANT ALL ON public."TabUsuario" TO anon, authenticated, service_role;
GRANT ALL ON public."TabProducto" TO anon, authenticated, service_role;
GRANT ALL ON public."TabEntregas" TO anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- PASO 3: Procedimientos / Funciones CRUD para "TabUsuario"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_usuario(
  p_ced_usuario text,
  p_nomb_usuario text,
  p_ape_usuario text,
  p_tlf_usuario text,
  p_email_usuario text,
  p_tip_usuario varchar
)
RETURNS "TabUsuario"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_usuario "TabUsuario";
BEGIN
  INSERT INTO public."TabUsuario" (
    "CedUsuario",
    "NombUsuario",
    "ApeUsuario",
    "TlfUsuario",
    "EmailUsuario",
    "TipUsuario",
    "FechReg"
  )
  VALUES (
    p_ced_usuario,
    p_nomb_usuario,
    p_ape_usuario,
    p_tlf_usuario,
    p_email_usuario,
    p_tip_usuario,
    CURRENT_TIME
  )
  RETURNING * INTO v_usuario;

  RETURN v_usuario;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_usuario(
  p_ced_usuario text,
  p_nomb_usuario text,
  p_ape_usuario text,
  p_tlf_usuario text,
  p_email_usuario text,
  p_tip_usuario varchar
)
RETURNS "TabUsuario"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_usuario "TabUsuario";
BEGIN
  UPDATE public."TabUsuario"
  SET
    "NombUsuario"  = p_nomb_usuario,
    "ApeUsuario"   = p_ape_usuario,
    "TlfUsuario"   = p_tlf_usuario,
    "EmailUsuario" = p_email_usuario,
    "TipUsuario"   = p_tip_usuario
  WHERE "CedUsuario" = p_ced_usuario
  RETURNING * INTO v_usuario;

  RETURN v_usuario;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_usuario(
  p_ced_usuario text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public."TabUsuario"
  WHERE "CedUsuario" = p_ced_usuario;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 4: Procedimientos / Funciones CRUD para "TabProducto"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_producto(
  p_ced_usuario text,
  p_nomb_producto text,
  p_cant_producto numeric,
  p_med_producto text
)
RETURNS "TabProducto"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_producto "TabProducto";
BEGIN
  INSERT INTO public."TabProducto" (
    "CodProducto",
    "CedUsuario",
    "NombProducto",
    "CantProducto",
    "MedProducto",
    "FechReg"
  )
  VALUES (
    gen_random_uuid(),
    p_ced_usuario,
    p_nomb_producto,
    p_cant_producto,
    p_med_producto,
    NOW()
  )
  RETURNING * INTO v_producto;

  RETURN v_producto;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_producto(
  p_cod_producto uuid,
  p_ced_usuario text,
  p_nomb_producto text,
  p_cant_producto numeric,
  p_med_producto text
)
RETURNS "TabProducto"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_producto "TabProducto";
BEGIN
  UPDATE public."TabProducto"
  SET
    "CedUsuario"   = p_ced_usuario,
    "NombProducto" = p_nomb_producto,
    "CantProducto" = p_cant_producto,
    "MedProducto"  = p_med_producto
  WHERE "CodProducto" = p_cod_producto
  RETURNING * INTO v_producto;

  RETURN v_producto;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_producto(
  p_cod_producto uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public."TabProducto"
  WHERE "CodProducto" = p_cod_producto;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 5: Procedimientos / Funciones CRUD para "TabEntregas"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_registrar_entrega(
  p_cod_producto uuid,
  p_ced_usuario text,
  p_cant_entrega numeric,
  p_nomb_transporte text,
  p_ced_transporte text,
  p_fech_entrega timestamptz,
  p_nomb_recib text,
  p_ced_recib text
)
RETURNS "TabEntregas"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_entrega "TabEntregas";
BEGIN
  INSERT INTO public."TabEntregas" (
    "CodEntregas",
    "CodProducto",
    "CedUsuario",
    "CantEntrega",
    "NombTransporte",
    "CedTransporte",
    "FechEntrega",
    "NombRecib",
    "CedRecib",
    "FechReg"
  )
  VALUES (
    gen_random_uuid(),
    p_cod_producto,
    p_ced_usuario,
    p_cant_entrega,
    p_nomb_transporte,
    p_ced_transporte,
    p_fech_entrega,
    p_nomb_recib,
    p_ced_recib,
    NOW()
  )
  RETURNING * INTO v_entrega;

  UPDATE public."TabProducto"
  SET "CantProducto" = GREATEST(0, "CantProducto" - p_cant_entrega)
  WHERE "CodProducto" = p_cod_producto;

  RETURN v_entrega;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_entrega(
  p_cod_entregas uuid,
  p_cod_producto uuid,
  p_ced_usuario text,
  p_cant_entrega numeric,
  p_nomb_transporte text,
  p_ced_transporte text,
  p_fech_entrega timestamptz,
  p_nomb_recib text,
  p_ced_recib text
)
RETURNS "TabEntregas"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_entrega "TabEntregas";
BEGIN
  UPDATE public."TabEntregas"
  SET
    "CodProducto"    = p_cod_producto,
    "CedUsuario"     = p_ced_usuario,
    "CantEntrega"    = p_cant_entrega,
    "NombTransporte" = p_nomb_transporte,
    "CedTransporte"  = p_ced_transporte,
    "FechEntrega"    = p_fech_entrega,
    "NombRecib"      = p_nomb_recib,
    "CedRecib"       = p_ced_recib
  WHERE "CodEntregas" = p_cod_entregas
  RETURNING * INTO v_entrega;

  RETURN v_entrega;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_entrega(
  p_cod_entregas uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public."TabEntregas"
  WHERE "CodEntregas" = p_cod_entregas;
END;
$$;
