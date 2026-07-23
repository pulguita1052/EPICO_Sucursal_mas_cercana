import type { Producto, OpcionEnvio } from '../../data/mock';
import { nombreSucursal, STOCK_POR_SUCURSAL } from '../../data/mock';
import SucursalSubCard from './SucursalSubCard';

interface OpcionesCardProps {
  productos: Producto[];
  opciones: OpcionEnvio[];
  qtyPorOpcion: Record<string, Record<string, number>>;
  selectedOpcion: string;
  onSelectOpcion: (opcionId: string) => void;
  onQtyChange: (opcionId: string, sku: string, qty: number) => void;
}

export default function OpcionesCard({
  productos,
  opciones,
  qtyPorOpcion,
  selectedOpcion,
  onSelectOpcion,
  onQtyChange,
}: OpcionesCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {opciones.map((opcion, idx) => {
        const qty = qtyPorOpcion[opcion.id] ?? {};
        // Una sucursal se cae de la opción en cuanto todas sus cantidades quedan en 0.
        const sucursalesActivas = opcion.sucursales.filter((s) => s.skus.some((sku) => (qty[sku] ?? 0) > 0));
        const selected = selectedOpcion === opcion.id;

        return (
          <div key={opcion.id} style={{ borderRadius: 10, boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>
            <div
              onClick={() => onSelectOpcion(opcion.id)}
              style={{
                cursor: 'pointer',
                height: 60,
                borderRadius: '10px 10px 0 0',
                background: 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: selected ? 'inset 0 0 0 7px var(--navy)' : 'inset 0 0 0 1px var(--border-strong)',
                  }}
                />
                <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
                  Opción {idx + 1} · {sucursalesActivas.length} {sucursalesActivas.length === 1 ? 'envío' : 'envíos'}
                </span>
              </div>
            </div>

            {selected && (
              <div style={{ padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {sucursalesActivas.map((suc) => (
                  <SucursalSubCard
                    key={suc.sucursalId}
                    nombre={nombreSucursal(suc.sucursalId)}
                    items={suc.skus.map((sku) => {
                      const producto = productos.find((p) => p.sku === sku)!;
                      const stockSucursal = STOCK_POR_SUCURSAL[suc.sucursalId]?.[sku] ?? 0;
                      return {
                        sku,
                        nombre: producto.nombre,
                        existencia: stockSucursal,
                        qty: qty[sku] ?? 0,
                        unitario: producto.unitario,
                        editable: true,
                        maxQty: stockSucursal,
                        onChange: (v) => onQtyChange(opcion.id, sku, Math.min(v, stockSucursal)),
                      };
                    })}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
