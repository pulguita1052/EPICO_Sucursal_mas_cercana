import type { Sucursal } from '../lib/traspasos';

export interface Producto {
  sku: string;
  nombre: string;
  unitario: number;
}

export const PRODUCTOS: Producto[] = [
  { sku: 'P1', nombre: 'FOCO HALOGENO H4 / 9003 TRANSPARENTE 12 VOLTIOS 100/90 1 P43', unitario: 1964 },
  { sku: 'P2', nombre: 'LIMPIADOR CARBURADOR 10 Y CUERPO DE ACELERACION EN AEROSOL T', unitario: 2655 },
  { sku: 'P3', nombre: 'TERMINAL INSTALACION REDONDA ZINC ROJO 5/32 IMPORTADO R-5/32', unitario: 4105 },
  { sku: 'P4', nombre: 'CINTA AISLANTE NEGRO 60 PLASTICA VERZE 20 U/L', unitario: 1394 },
  { sku: 'P5', nombre: 'INTERRUPTOR LLAVE 11 TIPO UNIVERSAL CAMIONES 60-79 POLLAK 31', unitario: 2546 },
];

export const SUCURSAL_PREDEFINIDA_ID = 'tesistan';

export const SUCURSALES: Sucursal[] = [
  { id: 'tesistan', nombre: 'Tesistán', categoria: 'local', distanciaKm: 14.6, plaza: 'GDL, JAL' },
  { id: 'zapopan-centro', nombre: 'Zapopan Centro', categoria: 'local', distanciaKm: 8, plaza: 'GDL, JAL' },
  { id: 'providencia', nombre: 'Providencia', categoria: 'local', distanciaKm: 15, plaza: 'GDL, JAL' },
  { id: 'chapala', nombre: 'Chapala', categoria: 'localExtendido', distanciaKm: 45, plaza: 'Chapala, JAL' },
  { id: 'los-altos', nombre: 'Los Altos', categoria: 'localExtendido', distanciaKm: 58, plaza: 'Tepatitlán, JAL' },
  { id: 'leon-bodega', nombre: 'León Bodega', categoria: 'foranea', distanciaKm: 210, plaza: 'León, GTO' },
  { id: 'toluca-bodega', nombre: 'Toluca Bodega', categoria: 'foranea', distanciaKm: 500, plaza: 'Toluca, EDOMEX' },
  { id: 'cdmx-santa-martha', nombre: 'CDMX Santa Martha', categoria: 'foranea', distanciaKm: 535, plaza: 'CDMX' },
  { id: 'cdmx-bodega', nombre: 'CDMX Bodega', categoria: 'foranea', distanciaKm: 540, plaza: 'CDMX' },
];

export function nombreSucursal(id: string): string {
  return SUCURSALES.find((s) => s.id === id)?.nombre ?? id;
}

export function plazaSucursal(id: string): string {
  return SUCURSALES.find((s) => s.id === id)?.plaza ?? '';
}

// El stock de P3 está deliberadamente escaso en la plaza de GDL y concentrado
// en Toluca/CDMX, para que el escenario de Consolidación Foránea muestre los
// dos tramos: lo que alcanza por traspaso local y lo que obliga a traer
// mercancía de plazas foráneas.
export const STOCK_POR_SUCURSAL: Record<string, Record<string, number>> = {
  tesistan: { P1: 46, P2: 12, P3: 3, P4: 20, P5: 19 },
  'zapopan-centro': { P1: 30, P2: 20, P3: 6, P4: 25, P5: 8 },
  providencia: { P1: 14, P2: 10, P3: 6, P4: 12, P5: 4 },
  chapala: { P1: 50, P2: 30, P3: 0, P4: 40, P5: 15 },
  'los-altos': { P1: 12, P2: 8, P3: 0, P4: 10, P5: 6 },
  'leon-bodega': { P1: 80, P2: 60, P3: 0, P4: 70, P5: 40 },
  'toluca-bodega': { P1: 60, P2: 40, P3: 10, P4: 50, P5: 30 },
  'cdmx-santa-martha': { P1: 40, P2: 30, P3: 3, P4: 35, P5: 20 },
  'cdmx-bodega': { P1: 120, P2: 90, P3: 20, P4: 100, P5: 60 },
};

// Cantidad pedida por defecto para la sucursal predefinida: el artículo P5
// ya viene por encima de la existencia propia de Tesistán, para mostrar
// el flujo de traspasos desde el arranque.
export const QTY_PRE_INICIAL: Record<string, number> = { P1: 25, P2: 8, P3: 5, P4: 10, P5: 30 };

// Cantidad pedida base para el flujo normal (misma orden, distintas formas de cubrirla).
export const QTY_SEL_BASE: Record<string, number> = { P1: 12, P2: 8, P3: 5, P4: 15, P5: 10 };

// Pedido más grande para el escenario de Consolidación Foránea: P5 se resuelve
// con traspaso local y P3 excede lo que hay en toda la plaza de GDL, así que
// obliga a traer mercancía de Toluca y CDMX.
export const QTY_CONSOLIDACION_INICIAL: Record<string, number> = { P1: 12, P2: 8, P3: 24, P4: 15, P5: 14 };

export interface OpcionEnvio {
  id: string;
  sucursales: { sucursalId: string; skus: string[] }[];
}

// Combinaciones ilustrativas para el prototipo: qué sucursal cubre qué
// artículos en cada opción. No es un optimizador real de rutas/costos.
export const OPCIONES_ENVIO: OpcionEnvio[] = [
  {
    id: 'opcion-1',
    sucursales: [{ sucursalId: 'cdmx-bodega', skus: ['P1', 'P2', 'P3', 'P4', 'P5'] }],
  },
  {
    id: 'opcion-2',
    sucursales: [
      { sucursalId: 'zapopan-centro', skus: ['P1', 'P2', 'P3', 'P4'] },
      { sucursalId: 'chapala', skus: ['P5'] },
    ],
  },
  {
    id: 'opcion-3',
    sucursales: [
      { sucursalId: 'zapopan-centro', skus: ['P1', 'P4'] },
      { sucursalId: 'providencia', skus: ['P2', 'P3'] },
      { sucursalId: 'chapala', skus: ['P5'] },
    ],
  },
];
