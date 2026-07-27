import type { AsignacionTraspaso, ResultadoConsolidacionForanea } from '../../lib/traspasos';
import type { Producto } from '../../data/mock';
import { nombreSucursal, plazaSucursal, STOCK_POR_SUCURSAL } from '../../data/mock';
import SucursalSubCard from './SucursalSubCard';

interface ConsolidacionForaneaFooterProps {
  resultado: ResultadoConsolidacionForanea;
  productos: Producto[];
}

function itemsDe(asig: AsignacionTraspaso, productos: Producto[]) {
  return asig.piezas.map((pieza) => {
    const producto = productos.find((p) => p.sku === pieza.sku)!;
    return {
      sku: pieza.sku,
      nombre: producto.nombre,
      existencia: STOCK_POR_SUCURSAL[asig.sucursalId]?.[pieza.sku] ?? 0,
      qty: pieza.qty,
      unitario: producto.unitario,
      editable: false,
    };
  });
}

// Los traspasos locales llegan cada uno por su cuenta; los foráneos viajan
// encadenados y bajan en un solo envío. La cadena se explica con una línea de
// ruta en vez de repetir una flecha entre cada sucursal.
export default function ConsolidacionForaneaFooter({ resultado, productos }: ConsolidacionForaneaFooterProps) {
  const { locales, cadenaForanea, baseId } = resultado;
  if (locales.length === 0 && cadenaForanea.length === 0) return null;

  // Las sucursales de una misma plaza consolidan entre ellas antes de seguir a
  // la siguiente, así que van juntas en el mismo tramo de la ruta.
  const tramos: { plaza: string; nombres: string[] }[] = [];
  for (const asig of cadenaForanea) {
    const plaza = plazaSucursal(asig.sucursalId);
    const actual = tramos[tramos.length - 1];
    if (actual && actual.plaza === plaza) actual.nombres.push(nombreSucursal(asig.sucursalId));
    else tramos.push({ plaza, nombres: [nombreSucursal(asig.sucursalId)] });
  }
  const ruta = [...tramos.map((t) => t.nombres.join(', ')), nombreSucursal(baseId)].join('  →  ');

  return (
    <div
      style={{
        marginTop: 16,
        marginLeft: 8,
        paddingLeft: 20,
        borderLeft: '2px solid var(--border-strong)',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
    >
      {locales.length > 0 && (
        <Grupo titulo="Traspasos locales">
          {locales.map((asig) => (
            <Fila key={asig.sucursalId} asig={asig} productos={productos} />
          ))}
        </Grupo>
      )}

      {cadenaForanea.length > 0 && (
        <Grupo titulo="Consolidación foránea" ruta={ruta}>
          {cadenaForanea.map((asig) => (
            <Fila key={asig.sucursalId} asig={asig} productos={productos} />
          ))}
        </Grupo>
      )}
    </div>
  );
}

function Grupo({ titulo, ruta, children }: { titulo: string; ruta?: string; children: React.ReactNode }) {
  return (
    <div>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
        }}
      >
        {titulo}
      </span>
      {ruta && (
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--amber)', marginTop: 4 }}>{ruta}</div>
      )}
      <div style={{ marginTop: 8 }}>{children}</div>
    </div>
  );
}

function Fila({ asig, productos }: { asig: AsignacionTraspaso; productos: Producto[] }) {
  return (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 8 }}>
      <SucursalSubCard
        compact
        defaultOpen={false}
        nombre={nombreSucursal(asig.sucursalId)}
        plaza={plazaSucursal(asig.sucursalId)}
        items={itemsDe(asig, productos)}
      />
    </div>
  );
}
