import type { AsignacionTraspaso } from '../../lib/traspasos';
import type { Producto } from '../../data/mock';
import { nombreSucursal, plazaSucursal, STOCK_POR_SUCURSAL } from '../../data/mock';
import SucursalSubCard from './SucursalSubCard';

interface TraspasosFooterProps {
  asignaciones: AsignacionTraspaso[];
  productos: Producto[];
}

// Traspasos anidados dentro de la sucursal base/predefinida: una línea
// conectora y una lista simple, para que se lean como "esto completa a la
// sucursal de arriba" y no como envíos independientes.
export default function TraspasosFooter({ asignaciones, productos }: TraspasosFooterProps) {
  if (asignaciones.length === 0) return null;

  return (
    <div style={{ marginTop: 16, marginLeft: 8, paddingLeft: 20, borderLeft: '2px solid var(--border-strong)' }}>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
        }}
      >
        Se completa con traspasos
      </span>

      {asignaciones.map((asig) => (
        <div key={asig.sucursalId} style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 8 }}>
          <SucursalSubCard
            compact
            defaultOpen={false}
            nombre={nombreSucursal(asig.sucursalId)}
            plaza={plazaSucursal(asig.sucursalId)}
            items={asig.piezas.map((pieza) => {
              const producto = productos.find((p) => p.sku === pieza.sku)!;
              return {
                sku: pieza.sku,
                nombre: producto.nombre,
                existencia: STOCK_POR_SUCURSAL[asig.sucursalId]?.[pieza.sku] ?? 0,
                qty: pieza.qty,
                unitario: producto.unitario,
                editable: false,
              };
            })}
          />
        </div>
      ))}
    </div>
  );
}
