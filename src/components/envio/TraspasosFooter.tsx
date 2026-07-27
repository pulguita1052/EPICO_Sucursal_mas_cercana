import type { AsignacionTraspaso } from '../../lib/traspasos';
import type { Producto } from '../../data/mock';
import { nombreSucursal, STOCK_POR_SUCURSAL } from '../../data/mock';
import SucursalSubCard from './SucursalSubCard';

interface TraspasosFooterProps {
  asignaciones: AsignacionTraspaso[];
  productos: Producto[];
}

// Traspasos anidados visualmente dentro de la sucursal base/predefinida:
// una línea conectora + tarjetas compactas, para que se lean como "esto
// completa a la sucursal de arriba" y no como envíos independientes.
export default function TraspasosFooter({ asignaciones, productos }: TraspasosFooterProps) {
  if (asignaciones.length === 0) return null;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span className="material-icons" style={{ fontSize: 16, color: 'var(--info-blue)' }}>
          sync_alt
        </span>
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
          }}
        >
          Se completa con {asignaciones.length === 1 ? 'traspaso de 1 sucursal' : `traspasos de ${asignaciones.length} sucursales`}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          marginLeft: 8,
          paddingLeft: 20,
          borderLeft: '2px solid var(--border-strong)',
        }}
      >
        {asignaciones.map((asig) => (
          <SucursalSubCard
            key={asig.sucursalId}
            compact
            defaultOpen={false}
            nombre={nombreSucursal(asig.sucursalId)}
            badge={{ label: 'Traspaso entrante', tone: 'info' }}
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
        ))}
      </div>
    </div>
  );
}
