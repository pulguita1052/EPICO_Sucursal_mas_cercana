import type { AsignacionTraspaso } from '../../lib/traspasos';
import type { Producto } from '../../data/mock';
import { nombreSucursal, STOCK_POR_SUCURSAL, SUCURSALES } from '../../data/mock';
import { ordenarComoCadena } from '../../lib/traspasos';
import SucursalSubCard from './SucursalSubCard';

interface CadenaConsolidacionProps {
  asignaciones: AsignacionTraspaso[];
  nombreBase: string;
  productos: Producto[];
}

// Ruta secuencial en vez de traspasos paralelos: cada sucursal foránea entrega
// a la siguiente (de más lejana a más cercana) y solo la última hace el envío
// final a la sucursal base — en vez de que cada foránea le mande directo.
export default function CadenaConsolidacion({ asignaciones, nombreBase, productos }: CadenaConsolidacionProps) {
  if (asignaciones.length === 0) return null;

  const cadena = ordenarComoCadena(asignaciones, SUCURSALES);

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span className="material-icons" style={{ fontSize: 16, color: 'var(--info-blue)' }}>
          alt_route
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
          Ruta de consolidación foránea
        </span>
      </div>

      <div style={{ marginLeft: 8, paddingLeft: 20, borderLeft: '2px dashed var(--border-strong)' }}>
        {cadena.map((asig, i) => (
          <div key={asig.sucursalId}>
            <SucursalSubCard
              compact
              defaultOpen={false}
              nombre={nombreSucursal(asig.sucursalId)}
              badge={{ label: i === 0 ? 'Origen de la consolidación' : 'Consolida y reenvía', tone: 'info' }}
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
            <ChainArrow
              label={
                i < cadena.length - 1
                  ? `Se consolida en ${nombreSucursal(cadena[i + 1].sucursalId)}`
                  : `Se envía a ${nombreBase} (sucursal base)`
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function ChainArrow({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '6px 0' }}>
      <span className="material-icons" style={{ fontSize: 16, color: 'var(--text-faint)' }}>
        arrow_downward
      </span>
      <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textAlign: 'center' }}>{label}</span>
    </div>
  );
}
