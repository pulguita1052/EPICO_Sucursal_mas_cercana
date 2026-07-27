export type CategoriaSucursal = 'local' | 'localExtendido' | 'foranea';

export interface Sucursal {
  id: string;
  nombre: string;
  categoria: CategoriaSucursal;
  distanciaKm: number;
  /** Plaza/estado, para que se lea de dónde viene la mercancía (GDL, CDMX, …). */
  plaza: string;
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
  /** Lo que quedó sin cubrir, para poder encadenar otra ronda de candidatas. */
  restante: Record<string, number>;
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
  const pendiente: Record<string, number> = {};
  for (const sku of Object.keys(restante)) {
    if (restante[sku] > 0) pendiente[sku] = restante[sku];
  }
  return { asignaciones, cubierto, restante: pendiente };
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
    return {
      viable: false,
      baseId: '',
      cajaGris: [],
      traspasos: { asignaciones: [], cubierto: false, restante: {} },
    };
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

export interface ResultadoConsolidacionForanea {
  viable: boolean;
  baseId: string;
  cajaGris: string[];
  /** Sucursales de la misma plaza que envían directo a la base. */
  locales: AsignacionTraspaso[];
  /** Foráneas ordenadas de más lejana a más cercana: cada una entrega a la
   *  siguiente y solo la última (la consolidadora) hace el envío a la base. */
  cadenaForanea: AsignacionTraspaso[];
}

// Flujo de consolidación foránea: primero se agota lo que puede llegar por
// traspaso local (misma plaza, envío directo a la base) y solo el faltante
// restante se busca en plazas foráneas. Esas foráneas no mandan cada una su
// propio envío a la base: se encadenan de la más lejana a la más cercana, de
// modo que la mercancía se va juntando en el camino y baja a la base en un
// solo envío consolidado.
//
// Mismas simplificaciones de prototipo que `calcularOpcionConTraspasos`
// (sin promociones/pickup, orden solo por distancia, reserva mínima como
// stand-in del umbral dinámico, sin regla de rentabilidad).
export function calcularConsolidacionForanea(
  qty: Record<string, number>,
  sucursales: Sucursal[],
  stockPorSucursal: Record<string, Record<string, number>>,
): ResultadoConsolidacionForanea {
  const base = sucursalMasCercana(sucursales);
  if (!base) return { viable: false, baseId: '', cajaGris: [], locales: [], cadenaForanea: [] };

  const stockBase = stockPorSucursal[base.id] ?? {};
  const cajaGris = Object.keys(qty).filter((sku) => (stockBase[sku] ?? 0) === 0);

  const qtyConsiderada: Record<string, number> = {};
  for (const sku of Object.keys(qty)) {
    if (!cajaGris.includes(sku)) qtyConsiderada[sku] = qty[sku];
  }

  const faltante = calcularFaltante(qtyConsiderada, stockBase);

  const candidatasLocales = sucursales.filter(
    (s) => s.id !== base.id && (s.categoria === 'local' || s.categoria === 'localExtendido'),
  );
  const tramoLocal = calcularTraspasos(faltante, candidatasLocales, stockPorSucursal);

  const candidatasForaneas = sucursales.filter((s) => s.categoria === 'foranea');
  const tramoForaneo = calcularTraspasos(tramoLocal.restante, candidatasForaneas, stockPorSucursal);

  const cadenaForanea = ordenarComoCadena(tramoForaneo.asignaciones, sucursales);

  return {
    // Si lo local alcanzaba solo, esta opción sería idéntica a la de traspasos
    // locales y no tendría sentido ofrecerla: se exige al menos un tramo foráneo.
    viable: tramoForaneo.cubierto && cadenaForanea.length > 0,
    baseId: base.id,
    cajaGris,
    locales: tramoLocal.asignaciones,
    cadenaForanea,
  };
}
