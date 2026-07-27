export type CategoriaSucursal = 'local' | 'localExtendido' | 'foranea';

export interface Sucursal {
  id: string;
  nombre: string;
  categoria: CategoriaSucursal;
  distanciaKm: number;
}

// Reserva mínima: una sucursal no presta si su stock restante tras el
// traspaso caería por debajo de este porcentaje de su propia existencia.
export const RESERVA_MINIMA_PCT = 0.2;

export interface AsignacionTraspaso {
  sucursalId: string;
  piezas: { sku: string; qty: number }[];
}

export interface ResultadoTraspaso {
  asignaciones: AsignacionTraspaso[];
  cubierto: boolean;
}

export function calcularFaltante(
  qtyPorSku: Record<string, number>,
  stockPropio: Record<string, number>,
): Record<string, number> {
  const faltante: Record<string, number> = {};
  for (const sku of Object.keys(qtyPorSku)) {
    const falta = qtyPorSku[sku] - (stockPropio[sku] ?? 0);
    if (falta > 0) faltante[sku] = falta;
  }
  return faltante;
}

// Reparte el faltante entre sucursales candidatas, más cercana primero
// (locales y locales extendidas primero; foráneas sin límite de distancia
// en este flujo). Cada sucursal solo presta por encima de su reserva mínima.
export function calcularTraspasos(
  faltantePorSku: Record<string, number>,
  sucursales: Sucursal[],
  stockPorSucursal: Record<string, Record<string, number>>,
  excluirIds: string[] = [],
): ResultadoTraspaso {
  const restante: Record<string, number> = { ...faltantePorSku };
  const candidatas = sucursales
    .filter((s) => !excluirIds.includes(s.id))
    .slice()
    .sort((a, b) => a.distanciaKm - b.distanciaKm);

  const asignaciones: AsignacionTraspaso[] = [];

  for (const suc of candidatas) {
    const stock = stockPorSucursal[suc.id] ?? {};
    const piezas: { sku: string; qty: number }[] = [];
    for (const sku of Object.keys(restante)) {
      if (restante[sku] <= 0) continue;
      const existencia = stock[sku] ?? 0;
      const prestable = Math.max(0, existencia - Math.ceil(existencia * RESERVA_MINIMA_PCT));
      const qty = Math.min(prestable, restante[sku]);
      if (qty > 0) {
        piezas.push({ sku, qty });
        restante[sku] -= qty;
      }
    }
    if (piezas.length > 0) asignaciones.push({ sucursalId: suc.id, piezas });
    if (Object.values(restante).every((v) => v <= 0)) break;
  }

  const cubierto = Object.values(restante).every((v) => v <= 0);
  return { asignaciones, cubierto };
}

export function sucursalMasCercana(sucursales: Sucursal[], excluirIds: string[] = []): Sucursal | undefined {
  return sucursales
    .filter((s) => !excluirIds.includes(s.id))
    .slice()
    .sort((a, b) => a.distanciaKm - b.distanciaKm)[0];
}

export interface ResultadoOpcionConTraspasos {
  viable: boolean;
  baseId: string;
  /** SKUs sin existencia en la sucursal base — quedan excluidos de la opción por completo. */
  cajaGris: string[];
  traspasos: ResultadoTraspaso;
}

// "Opción con traspasos": arma una opción de envío alrededor de la sucursal más
// cercana (base) y la completa con traspasos de sucursales candidatas
// (por defecto locales/locales extendidas; ver `categoriasPermitidas` para
// restringir a otras categorías, p. ej. solo foráneas para la cadena de
// consolidación foránea). Si con todo ese pool no se cubre el 100% de lo que
// sí está disponible en la base, la opción no es viable.
//
// Simplificaciones de prototipo, señaladas explícitamente porque la regla de
// negocio real todavía no está definida:
// - No se modelan promociones ni productos exclusivos de pickup (el catálogo
//   mock no trae esos atributos).
// - El orden de prioridad entre candidatas usa solo distancia; las "reglas de
//   ordenamiento del segmento del cliente" no están modeladas.
// - RESERVA_MINIMA_PCT se reutiliza como stand-in del "umbral dinámico
//   (ERB-45161)", que no está definido aquí.
// - La regla de rentabilidad (punto 4) no se implementa: está pendiente de
//   una historia separada, según se indicó al pedir esta opción.
export function calcularOpcionConTraspasos(
  qty: Record<string, number>,
  sucursales: Sucursal[],
  stockPorSucursal: Record<string, Record<string, number>>,
  categoriasPermitidas: CategoriaSucursal[] = ['local', 'localExtendido'],
): ResultadoOpcionConTraspasos {
  const base = sucursalMasCercana(sucursales);
  if (!base) {
    return { viable: false, baseId: '', cajaGris: [], traspasos: { asignaciones: [], cubierto: false } };
  }

  const stockBase = stockPorSucursal[base.id] ?? {};
  const cajaGris = Object.keys(qty).filter((sku) => (stockBase[sku] ?? 0) === 0);

  const qtyConsiderada: Record<string, number> = {};
  for (const sku of Object.keys(qty)) {
    if (!cajaGris.includes(sku)) qtyConsiderada[sku] = qty[sku];
  }

  const faltante = calcularFaltante(qtyConsiderada, stockBase);
  const candidatas = sucursales.filter((s) => s.id !== base.id && categoriasPermitidas.includes(s.categoria));
  const traspasos = calcularTraspasos(faltante, candidatas, stockPorSucursal, []);

  return { viable: traspasos.cubierto, baseId: base.id, cajaGris, traspasos };
}

// Ordena una lista de asignaciones como una cadena física: de la sucursal más
// lejana a la más cercana, para que cada una "entregue" a la siguiente y solo
// la última (la más cercana a la base) sea la que finalmente envía a la base.
export function ordenarComoCadena(
  asignaciones: AsignacionTraspaso[],
  sucursales: Sucursal[],
): AsignacionTraspaso[] {
  const distancia = (id: string) => sucursales.find((s) => s.id === id)?.distanciaKm ?? 0;
  return [...asignaciones].sort((a, b) => distancia(b.sucursalId) - distancia(a.sucursalId));
}
