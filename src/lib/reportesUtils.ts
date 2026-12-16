import {
  formatCodigo,
  parseCantidadInventario,
  type TbEmpresas,
  type TbEntregas,
  type TbInventario,
  type TbLote,
  type TbProducto,
  type TbTransportistas,
  type TbUsuarios,
} from '../types/agro';

export type TipoMovimiento =
  | 'entrega'
  | 'inventario'
  | 'lote'
  | 'producto'
  | 'empresa'
  | 'transportista';

export interface MovimientoMensual {
  id: string;
  fechaIso: string;
  fechaDisplay: string;
  tipo: TipoMovimiento;
  codigo: string;
  titulo: string;
  detalle: string;
  cantidadTexto: string;
  estadoTexto: string;
}

export interface ResumenMesSerie {
  mesKey: string; // YYYY-MM
  etiquetaCorta: string; // Ej. "Dic"
  etiquetaLarga: string; // Ej. "Diciembre 2026"
  entregas: number;
  volumenEntregado: number;
  inventario: number;
  lotes: number;
  totalMovimientos: number;
}

export interface RankingItem {
  id: string;
  nombre: string;
  subtitulo: string;
  cantidad: number;
  unidad: string;
  conteo: number;
}

const MESES_CORTOS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const MESES_LARGOS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const ESTADO_ENTREGA_LABELS: Record<string, string> = {
  E: 'Entregada',
  T: 'En Tránsito',
  P: 'Pendiente',
  C: 'Cancelada',
};

export function getMesActualKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function desplazarMesKey(mesKey: string, deltaMeses: number): string {
  const [yStr, mStr] = mesKey.split('-');
  const y = Number(yStr) || new Date().getFullYear();
  const m = (Number(mStr) || 1) - 1;
  const date = new Date(y, m + deltaMeses, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}`;
}

export function formatearMesLargo(mesKey: string): string {
  const [yStr, mStr] = mesKey.split('-');
  const mIdx = Number(mStr) - 1;
  if (mIdx >= 0 && mIdx < 12) {
    return `${MESES_LARGOS[mIdx]} ${yStr}`;
  }
  return mesKey;
}

export function formatearMesCorto(mesKey: string): string {
  const [, mStr] = mesKey.split('-');
  const mIdx = Number(mStr) - 1;
  return mIdx >= 0 && mIdx < 12 ? MESES_CORTOS[mIdx] : mesKey;
}

/**
 * Extrae YYYY-MM desde un date (YYYY-MM-DD) o timestamptz ISO
 */
export function extraerMesKey(fecha?: string | null): string | null {
  if (!fecha) return null;
  if (/^\d{4}-\d{2}/.test(fecha)) {
    return fecha.slice(0, 7);
  }
  const parsed = new Date(fecha);
  if (Number.isNaN(parsed.getTime())) return null;
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(
    2,
    '0'
  )}`;
}

interface DatosAgro {
  usuarios: TbUsuarios[];
  transportistas: TbTransportistas[];
  empresas: TbEmpresas[];
  productos: TbProducto[];
  lotes: TbLote[];
  inventario: TbInventario[];
  entregas: TbEntregas[];
}

export function construirReporteMensual(datos: DatosAgro, mesKey: string) {
  const {
    usuarios,
    transportistas,
    empresas,
    productos,
    lotes,
    inventario,
    entregas,
  } = datos;

  const prodMap = new Map(productos.map((p) => [p.CodProd, p]));
  const loteMap = new Map(lotes.map((l) => [l.CodLot, l]));
  const empMap = new Map(empresas.map((e) => [e.CodDoc, e]));
  const transMap = new Map(transportistas.map((t) => [t.CedTranspor, t]));
  const usuMap = new Map(usuarios.map((u) => [u.CedUsuario, u]));

  const entregasMes = entregas.filter(
    (e) => extraerMesKey(e.FecEntr || e.FecCrea) === mesKey
  );
  const inventarioMes = inventario.filter(
    (i) => extraerMesKey(i.FecReg) === mesKey
  );
  const lotesMes = lotes.filter((l) => extraerMesKey(l.FecReg) === mesKey);
  const productosMes = productos.filter(
    (p) => extraerMesKey(p.FecReg) === mesKey
  );
  const empresasMes = empresas.filter(
    (e) => extraerMesKey(e.FecCrea) === mesKey
  );
  const transportistasMes = transportistas.filter(
    (t) => extraerMesKey(t.FecCrea) === mesKey
  );

  // Mes anterior para comparativa
  const mesAnteriorKey = desplazarMesKey(mesKey, -1);
  const entregasMesAnterior = entregas.filter(
    (e) => extraerMesKey(e.FecEntr || e.FecCrea) === mesAnteriorKey
  );

  const volumenEntregadoMes = entregasMes.reduce(
    (acc, e) => acc + Number(e.CantEntr || 0),
    0
  );
  const volumenIngresadoInventarioMes = inventarioMes.reduce(
    (acc, i) => acc + parseCantidadInventario(i.CantPro),
    0
  );

  // Distribución por estado de entregas
  const estadosEntrega = {
    E: 0,
    T: 0,
    P: 0,
    C: 0,
  };
  for (const e of entregasMes) {
    const code = (e.stsEntre || 'E').toUpperCase();
    if (code === 'E' || code === 'T' || code === 'P' || code === 'C') {
      estadosEntrega[code] += 1;
    } else {
      estadosEntrega.E += 1;
    }
  }

  // Ranking por producto despachado
  const prodStats = new Map<string, RankingItem>();
  for (const e of entregasMes) {
    const prod = prodMap.get(e.CodProd);
    const actual = prodStats.get(e.CodProd) ?? {
      id: e.CodProd,
      nombre: prod?.NomProd ?? formatCodigo(e.CodProd),
      subtitulo: `Código: ${formatCodigo(e.CodProd)}`,
      cantidad: 0,
      unidad: prod?.TipMed ?? 'unid.',
      conteo: 0,
    };
    actual.cantidad += Number(e.CantEntr || 0);
    actual.conteo += 1;
    prodStats.set(e.CodProd, actual);
  }
  const topProductos = Array.from(prodStats.values()).sort(
    (a, b) => b.cantidad - a.cantidad
  );

  // Ranking por empresa receptora
  const empStats = new Map<string, RankingItem>();
  for (const e of entregasMes) {
    const emp = empMap.get(e.CodDoc);
    const actual = empStats.get(e.CodDoc) ?? {
      id: e.CodDoc,
      nombre: emp?.NomEmp ?? e.CodDoc,
      subtitulo: e.CodDoc,
      cantidad: 0,
      unidad: 'unid.',
      conteo: 0,
    };
    actual.cantidad += Number(e.CantEntr || 0);
    actual.conteo += 1;
    empStats.set(e.CodDoc, actual);
  }
  const topEmpresas = Array.from(empStats.values()).sort(
    (a, b) => b.conteo - a.conteo || b.cantidad - a.cantidad
  );

  // Ranking por transportista
  const transStats = new Map<string, RankingItem>();
  for (const e of entregasMes) {
    const trans = transMap.get(e.CedTranspor);
    const actual = transStats.get(e.CedTranspor) ?? {
      id: e.CedTranspor,
      nombre: trans?.NomTransp ?? e.CedTranspor,
      subtitulo: `C.I. ${e.CedTranspor}`,
      cantidad: 0,
      unidad: 'unid.',
      conteo: 0,
    };
    actual.cantidad += Number(e.CantEntr || 0);
    actual.conteo += 1;
    transStats.set(e.CedTranspor, actual);
  }
  const topTransportistas = Array.from(transStats.values()).sort(
    (a, b) => b.conteo - a.conteo || b.cantidad - a.cantidad
  );

  // Serie de los últimos 6 meses terminando en mesKey
  const serie6Meses: ResumenMesSerie[] = [];
  for (let offset = -5; offset <= 0; offset++) {
    const k = desplazarMesKey(mesKey, offset);
    const ent = entregas.filter(
      (e) => extraerMesKey(e.FecEntr || e.FecCrea) === k
    );
    const inv = inventario.filter((i) => extraerMesKey(i.FecReg) === k);
    const lot = lotes.filter((l) => extraerMesKey(l.FecReg) === k);
    const vol = ent.reduce((acc, e) => acc + Number(e.CantEntr || 0), 0);

    serie6Meses.push({
      mesKey: k,
      etiquetaCorta: formatearMesCorto(k),
      etiquetaLarga: formatearMesLargo(k),
      entregas: ent.length,
      volumenEntregado: vol,
      inventario: inv.length,
      lotes: lot.length,
      totalMovimientos: ent.length + inv.length + lot.length,
    });
  }

  // Feed cronológico unificado de todos los movimientos del mes
  const movimientos: MovimientoMensual[] = [];

  for (const e of entregasMes) {
    const prod = prodMap.get(e.CodProd);
    const emp = empMap.get(e.CodDoc);
    const trans = transMap.get(e.CedTranspor);
    const fechaIso = e.FecEntr
      ? `${e.FecEntr}T${(e.HoraEntr || '00:00:00').slice(0, 8)}`
      : e.FecCrea || '';
    const sts = (e.stsEntre || 'E').toUpperCase();

    movimientos.push({
      id: `entrega-${e.CodEntr}`,
      fechaIso,
      fechaDisplay: `${e.FecEntr || '—'}${
        e.HoraEntr ? ` · ${e.HoraEntr.slice(0, 5)}` : ''
      }`,
      tipo: 'entrega',
      codigo: formatCodigo(e.CodEntr),
      titulo: `Entrega de ${prod?.NomProd ?? 'Producto'}`,
      detalle: `Empresa: ${emp?.NomEmp ?? e.CodDoc} · Transporte: ${
        trans?.NomTransp ?? e.CedTranspor
      }`,
      cantidadTexto: `${Number(e.CantEntr).toFixed(2)} ${prod?.TipMed ?? ''}`.trim(),
      estadoTexto: ESTADO_ENTREGA_LABELS[sts] ?? sts,
    });
  }

  for (const inv of inventarioMes) {
    const lote = loteMap.get(inv.CodLot);
    const prod = lote ? prodMap.get(lote.CodProd) : undefined;
    const usu = usuMap.get(inv.CedUsuario);
    const cant = parseCantidadInventario(inv.CantPro);

    movimientos.push({
      id: `inv-${inv.CodInv}`,
      fechaIso: inv.FecReg || '',
      fechaDisplay: inv.FecReg
        ? new Date(inv.FecReg).toLocaleDateString()
        : '—',
      tipo: 'inventario',
      codigo: formatCodigo(inv.CodInv),
      titulo: `Registro de stock: ${lote?.NomProd ?? prod?.NomProd ?? 'Lote'}`,
      detalle: `Lote ${formatCodigo(inv.CodLot)} · Resp.: ${
        usu ? `${usu.NomUsu} ${usu.ApeUsu}` : inv.CedUsuario
      }`,
      cantidadTexto: `${cant.toFixed(2)} ${prod?.TipMed ?? ''}`.trim(),
      estadoTexto: cant <= 25 ? 'Stock bajo' : 'Disponible',
    });
  }

  for (const l of lotesMes) {
    const prod = prodMap.get(l.CodProd);
    movimientos.push({
      id: `lote-${l.CodLot}`,
      fechaIso: l.FecReg || '',
      fechaDisplay: l.FecReg ? new Date(l.FecReg).toLocaleDateString() : '—',
      tipo: 'lote',
      codigo: formatCodigo(l.CodLot),
      titulo: `Nuevo lote: ${l.NomProd || prod?.NomProd || 'Producto'}`,
      detalle: `Producto: ${prod?.NomProd ?? formatCodigo(l.CodProd)}`,
      cantidadTexto: `${Number(l.LotTam).toFixed(2)} ${prod?.TipMed ?? ''}`.trim(),
      estadoTexto: 'Registrado',
    });
  }

  for (const p of productosMes) {
    movimientos.push({
      id: `prod-${p.CodProd}`,
      fechaIso: p.FecReg || '',
      fechaDisplay: p.FecReg ? new Date(p.FecReg).toLocaleDateString() : '—',
      tipo: 'producto',
      codigo: formatCodigo(p.CodProd),
      titulo: `Alta de producto: ${p.NomProd}`,
      detalle: `Unidad de medida: ${p.TipMed}`,
      cantidadTexto: p.TipMed,
      estadoTexto: 'Catálogo',
    });
  }

  for (const emp of empresasMes) {
    const activa = (emp.stsEmp || 'A').toUpperCase() !== 'I';
    movimientos.push({
      id: `emp-${emp.CodDoc}`,
      fechaIso: emp.FecCrea || '',
      fechaDisplay: emp.FecCrea
        ? new Date(emp.FecCrea).toLocaleDateString()
        : '—',
      tipo: 'empresa',
      codigo: emp.CodDoc,
      titulo: `Alta de empresa: ${emp.NomEmp}`,
      detalle: `Documento / RIF: ${emp.CodDoc}`,
      cantidadTexto: '—',
      estadoTexto: activa ? 'Activa' : 'Inactiva',
    });
  }

  for (const t of transportistasMes) {
    const activo = (t.stsTran || 'A').toUpperCase() !== 'I';
    movimientos.push({
      id: `trans-${t.CedTranspor}`,
      fechaIso: t.FecCrea || '',
      fechaDisplay: t.FecCrea
        ? new Date(t.FecCrea).toLocaleDateString()
        : '—',
      tipo: 'transportista',
      codigo: t.CedTranspor,
      titulo: `Alta de transportista: ${t.NomTransp}`,
      detalle: `Cédula: ${t.CedTranspor}`,
      cantidadTexto: '—',
      estadoTexto: activo ? 'Activo' : 'Inactivo',
    });
  }

  movimientos.sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));

  const variacionEntregas =
    entregasMesAnterior.length > 0
      ? Math.round(
          ((entregasMes.length - entregasMesAnterior.length) /
            entregasMesAnterior.length) *
            100
        )
      : entregasMes.length > 0
      ? 100
      : 0;

  return {
    mesKey,
    etiquetaMes: formatearMesLargo(mesKey),
    totalEntregas: entregasMes.length,
    entregasMesAnterior: entregasMesAnterior.length,
    variacionEntregas,
    volumenEntregadoMes,
    totalInventarioMes: inventarioMes.length,
    volumenIngresadoInventarioMes,
    totalLotesMes: lotesMes.length,
    totalAltasDirectorio:
      productosMes.length + empresasMes.length + transportistasMes.length,
    productosMesCount: productosMes.length,
    empresasMesCount: empresasMes.length,
    transportistasMesCount: transportistasMes.length,
    estadosEntrega,
    topProductos,
    topEmpresas,
    topTransportistas,
    serie6Meses,
    movimientos,
  };
}

/**
 * Descarga un archivo CSV compatible con Excel (UTF-8 BOM) con los movimientos del mes
 */
export function exportarReporteMensualCsv(
  mesKey: string,
  movimientos: MovimientoMensual[]
) {
  const escapar = (val: string) => `"${String(val).replace(/"/g, '""')}"`;

  const encabezados = [
    'Fecha',
    'Módulo',
    'Código',
    'Movimiento',
    'Detalle',
    'Cantidad / Unidad',
    'Estado',
  ];

  const moduloEtiqueta: Record<TipoMovimiento, string> = {
    entrega: 'Entregas',
    inventario: 'Inventario',
    lote: 'Lotes',
    producto: 'Productos',
    empresa: 'Empresas',
    transportista: 'Transportistas',
  };

  const filas = movimientos.map((m) =>
    [
      escapar(m.fechaDisplay),
      escapar(moduloEtiqueta[m.tipo]),
      escapar(m.codigo),
      escapar(m.titulo),
      escapar(m.detalle),
      escapar(m.cantidadTexto),
      escapar(m.estadoTexto),
    ].join(',')
  );

  const contenido = '\uFEFF' + [encabezados.join(','), ...filas].join('\r\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AgroControl_Reporte_${mesKey}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
