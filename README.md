# EPICO · Sucursal más cercana

Prototipo de "Nuevo pedido" con lógica de traspasos entre sucursales en el Paso 2 (Método de envío). Vite + React + TypeScript, sin backend (todo el estado y los datos son mock, en memoria).

`reference/design-original.html` conserva el diseño original exportado desde Claude Design, como referencia visual.

## Desarrollo

```bash
npm install
npm run dev
```

## Flujos implementados en el Paso 2

- **Sucursal predefinida** (`src/components/envio/PredefinidaCard.tsx`): la sucursal fija se completa con traspasos cuando le falta stock. Editar una cantidad que ya no esté cubierta exige recalcular (botón, bloquea "Continuar") antes de avanzar.
- **Selección de opciones** (`src/components/envio/OpcionesCard.tsx`): varias formas alternativas de cubrir el mismo pedido, cada una con 1 a n sucursales y sin traspasos. Editar una cantidad recalcula en vivo qué sucursales siguen participando en esa opción.

La lógica de asignación de traspasos vive en `src/lib/traspasos.ts` (`calcularTraspasos`), y los datos mock (catálogo de sucursales, stock, productos) en `src/data/mock.ts`.
