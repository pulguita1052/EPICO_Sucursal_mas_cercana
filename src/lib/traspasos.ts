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
