-- =============================================================================
-- SCRIPT SEGURO PARA EJECUTAR EN EL "SQL EDITOR" DE SUPABASE
-- Basado en el ERD de AgroControl (7 tablas):
--   "tbUsuarios", "tbTransportistas", "tbEmpresas", "tbProducto",
--   "tbLote", "tbInventario", "tbEntregas"
-- Configura: Valores por defecto, RLS estricto (solo usuarios autenticados),
-- verificación segura de correo autorizado y procedimientos CRUD endurecidos.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- PASO 0: Eliminar triggers previos sobre auth.users que bloqueen crear usuarios
-- -----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_vincular_auth_tab_usuario ON auth.users;
DROP FUNCTION IF EXISTS public.fn_vincular_auth_con_tab_usuario();

-- -----------------------------------------------------------------------------
-- PASO 1: Asegurar valores automáticos (UUID y Fechas de registro / creación)
-- -----------------------------------------------------------------------------
ALTER TABLE public."tbUsuarios"
  ALTER COLUMN "FechReg" SET DEFAULT CURRENT_TIME;

ALTER TABLE public."tbTransportistas"
  ALTER COLUMN "stsTran" SET DEFAULT 'A',
  ALTER COLUMN "FecCrea" SET DEFAULT NOW();

ALTER TABLE public."tbEmpresas"
  ALTER COLUMN "stsEmp" SET DEFAULT 'A',
  ALTER COLUMN "FecCrea" SET DEFAULT NOW();

ALTER TABLE public."tbProducto"
  ALTER COLUMN "CodProd" DROP DEFAULT,
  ALTER COLUMN "FecReg" SET DEFAULT NOW();

ALTER TABLE public."tbLote"
  ALTER COLUMN "CodLot" DROP DEFAULT,
  ALTER COLUMN "FecReg" SET DEFAULT NOW();

ALTER TABLE public."tbInventario"
  ALTER COLUMN "CodInv" DROP DEFAULT,
  ALTER COLUMN "FecReg" SET DEFAULT NOW();

ALTER TABLE public."tbEntregas"
  ALTER COLUMN "CodEntr" DROP DEFAULT,
  ALTER COLUMN "stsEntre" SET DEFAULT 'E',
  ALTER COLUMN "FecCrea" SET DEFAULT NOW();

-- -----------------------------------------------------------------------------
-- PASO 2: Configurar RLS estricto (SOLO usuarios autenticados; sin acceso anon)
-- -----------------------------------------------------------------------------
ALTER TABLE public."tbUsuarios" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tbTransportistas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tbEmpresas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tbProducto" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tbLote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tbInventario" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tbEntregas" ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas anteriores (incluidas las permisivas con anon)
DROP POLICY IF EXISTS "Acceso completo tbUsuarios" ON public."tbUsuarios";
DROP POLICY IF EXISTS "Acceso completo tbTransportistas" ON public."tbTransportistas";
DROP POLICY IF EXISTS "Acceso completo tbEmpresas" ON public."tbEmpresas";
DROP POLICY IF EXISTS "Acceso completo tbProducto" ON public."tbProducto";
DROP POLICY IF EXISTS "Acceso completo tbLote" ON public."tbLote";
DROP POLICY IF EXISTS "Acceso completo tbInventario" ON public."tbInventario";
DROP POLICY IF EXISTS "Acceso completo tbEntregas" ON public."tbEntregas";

DROP POLICY IF EXISTS "Solo autenticados tbUsuarios" ON public."tbUsuarios";
DROP POLICY IF EXISTS "Solo autenticados tbTransportistas" ON public."tbTransportistas";
DROP POLICY IF EXISTS "Solo autenticados tbEmpresas" ON public."tbEmpresas";
DROP POLICY IF EXISTS "Solo autenticados tbProducto" ON public."tbProducto";
DROP POLICY IF EXISTS "Solo autenticados tbLote" ON public."tbLote";
DROP POLICY IF EXISTS "Solo autenticados tbInventario" ON public."tbInventario";
DROP POLICY IF EXISTS "Solo autenticados tbEntregas" ON public."tbEntregas";

-- Revocar acceso directo a usuarios anónimos sobre todas las tablas
REVOKE ALL ON public."tbUsuarios" FROM anon;
REVOKE ALL ON public."tbTransportistas" FROM anon;
REVOKE ALL ON public."tbEmpresas" FROM anon;
REVOKE ALL ON public."tbProducto" FROM anon;
REVOKE ALL ON public."tbLote" FROM anon;
REVOKE ALL ON public."tbInventario" FROM anon;
REVOKE ALL ON public."tbEntregas" FROM anon;

-- Políticas de acceso restringidas a usuarios autenticados (auth.uid() IS NOT NULL)
CREATE POLICY "Solo autenticados tbUsuarios"
  ON public."tbUsuarios"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Solo autenticados tbTransportistas"
  ON public."tbTransportistas"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Solo autenticados tbEmpresas"
  ON public."tbEmpresas"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Solo autenticados tbProducto"
  ON public."tbProducto"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Solo autenticados tbLote"
  ON public."tbLote"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Solo autenticados tbInventario"
  ON public."tbInventario"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Solo autenticados tbEntregas"
  ON public."tbEntregas"
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Conceder permisos únicamente a usuarios autenticados y service_role
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbUsuarios" TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbTransportistas" TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbEmpresas" TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbProducto" TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbLote" TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbInventario" TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tbEntregas" TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- PASO 2.5: Función segura para validar activación de cuenta (retorna SOLO boolean)
-- Nunca expone nombres, cédulas, roles ni datos de tbUsuarios al cliente anónimo
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_correo_autorizado(p_email text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public."tbUsuarios"
    WHERE lower(trim("emailUsu")) = lower(trim(p_email))
  );
$$;

REVOKE ALL ON FUNCTION public.fn_correo_autorizado(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_correo_autorizado(text) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- PASO 3: Procedimientos CRUD para "tbUsuarios" (solo authenticated)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_usuario(
  p_ced_usuario text,
  p_nom_usu text,
  p_ape_usu text,
  p_num_telf text,
  p_email_usu text,
  p_tip_usu varchar
)
RETURNS "tbUsuarios"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_usuario "tbUsuarios";
BEGIN
  INSERT INTO public."tbUsuarios" (
    "CedUsuario", "NomUsu", "ApeUsu", "NumTelf", "emailUsu", "TipUsu", "FechReg"
  )
  VALUES (
    p_ced_usuario, p_nom_usu, p_ape_usu, p_num_telf, lower(trim(p_email_usu)), p_tip_usu, CURRENT_TIME
  )
  RETURNING * INTO v_usuario;
  RETURN v_usuario;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_usuario(
  p_ced_usuario text,
  p_nom_usu text,
  p_ape_usu text,
  p_num_telf text,
  p_email_usu text,
  p_tip_usu varchar
)
RETURNS "tbUsuarios"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_usuario "tbUsuarios";
BEGIN
  UPDATE public."tbUsuarios"
  SET
    "NomUsu"   = p_nom_usu,
    "ApeUsu"   = p_ape_usu,
    "NumTelf"  = p_num_telf,
    "emailUsu" = lower(trim(p_email_usu)),
    "TipUsu"   = p_tip_usu
  WHERE "CedUsuario" = p_ced_usuario
  RETURNING * INTO v_usuario;
  RETURN v_usuario;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_usuario(p_ced_usuario text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbUsuarios" WHERE "CedUsuario" = p_ced_usuario;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 4: Procedimientos CRUD para "tbTransportistas"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_transportista(
  p_ced_transpor text,
  p_nom_transp text,
  p_sts_tran varchar DEFAULT 'A'
)
RETURNS "tbTransportistas"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg "tbTransportistas";
BEGIN
  INSERT INTO public."tbTransportistas" ("CedTranspor", "NomTransp", "stsTran", "FecCrea")
  VALUES (p_ced_transpor, p_nom_transp, p_sts_tran, NOW())
  RETURNING * INTO v_reg;
  RETURN v_reg;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_transportista(
  p_ced_transpor text,
  p_nom_transp text,
  p_sts_tran varchar
)
RETURNS "tbTransportistas"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg "tbTransportistas";
BEGIN
  UPDATE public."tbTransportistas"
  SET "NomTransp" = p_nom_transp, "stsTran" = p_sts_tran
  WHERE "CedTranspor" = p_ced_transpor
  RETURNING * INTO v_reg;
  RETURN v_reg;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_transportista(p_ced_transpor text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbTransportistas" WHERE "CedTranspor" = p_ced_transpor;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 5: Procedimientos CRUD para "tbEmpresas"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_empresa(
  p_cod_doc text,
  p_nom_emp text,
  p_sts_emp varchar DEFAULT 'A'
)
RETURNS "tbEmpresas"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg "tbEmpresas";
BEGIN
  INSERT INTO public."tbEmpresas" ("CodDoc", "NomEmp", "stsEmp", "FecCrea")
  VALUES (p_cod_doc, p_nom_emp, p_sts_emp, NOW())
  RETURNING * INTO v_reg;
  RETURN v_reg;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_empresa(
  p_cod_doc text,
  p_nom_emp text,
  p_sts_emp varchar
)
RETURNS "tbEmpresas"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg "tbEmpresas";
BEGIN
  UPDATE public."tbEmpresas"
  SET "NomEmp" = p_nom_emp, "stsEmp" = p_sts_emp
  WHERE "CodDoc" = p_cod_doc
  RETURNING * INTO v_reg;
  RETURN v_reg;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_empresa(p_cod_doc text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbEmpresas" WHERE "CodDoc" = p_cod_doc;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 6: Procedimientos CRUD para "tbProducto"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_producto(
  p_cod_prod text,
  p_nom_prod text,
  p_tip_med text
)
RETURNS "tbProducto"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_producto "tbProducto";
BEGIN
  INSERT INTO public."tbProducto" ("CodProd", "NomProd", "TipMed", "FecReg")
  VALUES (trim(p_cod_prod), p_nom_prod, p_tip_med, NOW())
  RETURNING * INTO v_producto;
  RETURN v_producto;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_producto(
  p_cod_prod text,
  p_nom_prod text,
  p_tip_med text
)
RETURNS "tbProducto"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_producto "tbProducto";
BEGIN
  UPDATE public."tbProducto"
  SET "NomProd" = p_nom_prod, "TipMed" = p_tip_med
  WHERE "CodProd" = p_cod_prod
  RETURNING * INTO v_producto;
  RETURN v_producto;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_producto(p_cod_prod text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbProducto" WHERE "CodProd" = p_cod_prod;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 7: Procedimientos CRUD para "tbLote"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_lote(
  p_cod_lot text,
  p_cod_prod text,
  p_nom_prod text,
  p_lot_tam numeric
)
RETURNS "tbLote"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lote "tbLote";
BEGIN
  INSERT INTO public."tbLote" ("CodLot", "CodProd", "NomProd", "LotTam", "FecReg")
  VALUES (trim(p_cod_lot), p_cod_prod, p_nom_prod, p_lot_tam, NOW())
  RETURNING * INTO v_lote;
  RETURN v_lote;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_lote(
  p_cod_lot text,
  p_cod_prod text,
  p_nom_prod text,
  p_lot_tam numeric
)
RETURNS "tbLote"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lote "tbLote";
BEGIN
  UPDATE public."tbLote"
  SET "CodProd" = p_cod_prod, "NomProd" = p_nom_prod, "LotTam" = p_lot_tam
  WHERE "CodLot" = p_cod_lot
  RETURNING * INTO v_lote;
  RETURN v_lote;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_lote(p_cod_lot text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbLote" WHERE "CodLot" = p_cod_lot;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 8: Procedimientos CRUD para "tbInventario"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_crear_inventario(
  p_cod_inv text,
  p_ced_usuario text,
  p_cod_lot text,
  p_cant_pro text
)
RETURNS "tbInventario"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv "tbInventario";
BEGIN
  INSERT INTO public."tbInventario" ("CodInv", "CedUsuario", "CodLot", "CantPro", "FecReg")
  VALUES (trim(p_cod_inv), p_ced_usuario, p_cod_lot, p_cant_pro, NOW())
  RETURNING * INTO v_inv;
  RETURN v_inv;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_inventario(
  p_cod_inv text,
  p_ced_usuario text,
  p_cod_lot text,
  p_cant_pro text
)
RETURNS "tbInventario"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv "tbInventario";
BEGIN
  UPDATE public."tbInventario"
  SET "CedUsuario" = p_ced_usuario, "CodLot" = p_cod_lot, "CantPro" = p_cant_pro
  WHERE "CodInv" = p_cod_inv
  RETURNING * INTO v_inv;
  RETURN v_inv;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_inventario(p_cod_inv text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbInventario" WHERE "CodInv" = p_cod_inv;
END;
$$;

-- -----------------------------------------------------------------------------
-- PASO 9: Procedimientos CRUD para "tbEntregas"
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sp_registrar_entrega(
  p_cod_entr text,
  p_ced_usuario text,
  p_ced_transpor text,
  p_cod_prod text,
  p_cod_doc text,
  p_cod_inv text,
  p_cant_entr numeric,
  p_fec_entr date,
  p_hora_entr time,
  p_sts_entre varchar DEFAULT 'E'
)
RETURNS "tbEntregas"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_entrega "tbEntregas";
BEGIN
  INSERT INTO public."tbEntregas" (
    "CodEntr",
    "CedUsuario",
    "CedTranspor",
    "CodProd",
    "CodDoc",
    "CodInv",
    "CantEntr",
    "FecEntr",
    "HoraEntr",
    "stsEntre",
    "FecCrea"
  )
  VALUES (
    trim(p_cod_entr),
    p_ced_usuario,
    p_ced_transpor,
    p_cod_prod,
    p_cod_doc,
    p_cod_inv,
    p_cant_entr,
    p_fec_entr,
    p_hora_entr,
    p_sts_entre,
    NOW()
  )
  RETURNING * INTO v_entrega;

  -- Descontar automáticamente de tbInventario ("CantPro" es text numérico)
  UPDATE public."tbInventario"
  SET "CantPro" = GREATEST(0, COALESCE(NULLIF("CantPro", '')::numeric, 0) - p_cant_entr)::text
  WHERE "CodInv" = p_cod_inv;

  RETURN v_entrega;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_actualizar_entrega(
  p_cod_entr text,
  p_ced_usuario text,
  p_ced_transpor text,
  p_cod_prod text,
  p_cod_doc text,
  p_cod_inv text,
  p_cant_entr numeric,
  p_fec_entr date,
  p_hora_entr time,
  p_sts_entre varchar
)
RETURNS "tbEntregas"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_entrega "tbEntregas";
BEGIN
  UPDATE public."tbEntregas"
  SET
    "CedUsuario"  = p_ced_usuario,
    "CedTranspor" = p_ced_transpor,
    "CodProd"     = p_cod_prod,
    "CodDoc"      = p_cod_doc,
    "CodInv"      = p_cod_inv,
    "CantEntr"    = p_cant_entr,
    "FecEntr"     = p_fec_entr,
    "HoraEntr"    = p_hora_entr,
    "stsEntre"    = p_sts_entre
  WHERE "CodEntr" = p_cod_entr
  RETURNING * INTO v_entrega;

  RETURN v_entrega;
END;
$$;

CREATE OR REPLACE FUNCTION public.sp_eliminar_entrega(p_cod_entr text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public."tbEntregas" WHERE "CodEntr" = p_cod_entr;
END;
$$;

-- Restringir ejecución de todos los procedimientos CRUD únicamente a authenticated
REVOKE ALL ON FUNCTION public.sp_crear_usuario(text, text, text, text, text, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_usuario(text, text, text, text, text, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_usuario(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_crear_transportista(text, text, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_transportista(text, text, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_transportista(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_crear_empresa(text, text, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_empresa(text, text, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_empresa(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_crear_producto(text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_producto(text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_producto(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_crear_lote(text, text, text, numeric) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_lote(text, text, text, numeric) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_lote(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_crear_inventario(text, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_inventario(text, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_inventario(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_registrar_entrega(text, text, text, text, text, text, numeric, date, time, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_actualizar_entrega(text, text, text, text, text, text, numeric, date, time, varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sp_eliminar_entrega(text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.sp_crear_usuario(text, text, text, text, text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_usuario(text, text, text, text, text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_usuario(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_crear_transportista(text, text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_transportista(text, text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_transportista(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_crear_empresa(text, text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_empresa(text, text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_empresa(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_crear_producto(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_producto(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_producto(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_crear_lote(text, text, text, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_lote(text, text, text, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_lote(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_crear_inventario(text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_inventario(text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_inventario(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_registrar_entrega(text, text, text, text, text, text, numeric, date, time, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_actualizar_entrega(text, text, text, text, text, text, numeric, date, time, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sp_eliminar_entrega(text) TO authenticated;
