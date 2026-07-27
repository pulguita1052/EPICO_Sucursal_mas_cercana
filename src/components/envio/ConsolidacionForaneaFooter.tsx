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

// Los traspasos locales llegan cada uno por su cuenta; los foráneos se juntan
// en una sucursal consolidadora y de ahí bajan en un solo envío.
export default function ConsolidacionForaneaFooter({ resultado, productos }: ConsolidacionForaneaFooterProps) {
  const { locales, cadenaForanea } = resultado;
  if (locales.length === 0 && cadenaForanea.length === 0) return null;

  // La cadena viene ordenada de la más lejana a la más cercana, así que la
  // consolidadora es la última. En la lista se muestra primero, porque es la
  // que finalmente le envía a la sucursal base.
  const consolidadora = cadenaForanea[cadenaForanea.length - 1];
  const foraneas = consolidadora
    ? [consolidadora, ...cadenaForanea.filter((a) => a.sucursalId !== consolidadora.sucursalId)]
    : [];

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

      {foraneas.length > 0 && (
        <Grupo titulo="Traspasos foráneos">
          {foraneas.map((asig) => (
            <Fila
              key={asig.sucursalId}
              asig={asig}
              productos={productos}
              badge={
                asig.sucursalId === consolidadora.sucursalId
                  ? { label: 'Sucursal de consolidación foránea', tone: 'amber' as const }
                  : undefined
              }
            />
          ))}
        </Grupo>
      )}
    </div>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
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
      <div style={{ marginTop: 8 }}>{children}</div>
    </div>
  );
}

function Fila({
  asig,
  productos,
  badge,
}: {
  asig: AsignacionTraspaso;
  productos: Producto[];
  badge?: { label: string; tone: 'danger' | 'info' | 'amber' };
}) {
  return (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 8 }}>
      <SucursalSubCard
        compact
        defaultOpen={false}
        nombre={nombreSucursal(asig.sucursalId)}
        plaza={plazaSucursal(asig.sucursalId)}
        badge={badge}
        items={itemsDe(asig, productos)}
      />
    </div>
  );
}
