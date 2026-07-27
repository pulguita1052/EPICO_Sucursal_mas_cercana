import type { ReactNode } from 'react';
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

function totalPiezas(asignaciones: AsignacionTraspaso[]): number {
  return asignaciones.reduce((acc, a) => acc + a.piezas.reduce((s, p) => s + p.qty, 0), 0);
}

// Los dos tramos que alimentan a la sucursal base se muestran como grupos
// separados porque se comportan distinto: los locales llegan cada uno por su
// cuenta, mientras que los foráneos viajan encadenados y bajan en un solo envío.
export default function ConsolidacionForaneaFooter({ resultado, productos }: ConsolidacionForaneaFooterProps) {
  const { locales, cadenaForanea, baseId } = resultado;
  if (locales.length === 0 && cadenaForanea.length === 0) return null;

  const nombreBase = nombreSucursal(baseId);
  const consolidadora = cadenaForanea[cadenaForanea.length - 1];

  return (
    <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
        }}
      >
        Mercancía que llega a {nombreBase}
      </span>

      {locales.length > 0 && (
        <Grupo
          acento="var(--navy)"
          icono="sync_alt"
          titulo={`Traspasos locales · ${locales.length} ${locales.length === 1 ? 'sucursal' : 'sucursales'}`}
          resumen={`${totalPiezas(locales)} pzs · llegan directo a ${nombreBase}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {locales.map((asig) => (
              <SucursalSubCard
                key={asig.sucursalId}
                compact
                defaultOpen={false}
                nombre={nombreSucursal(asig.sucursalId)}
                plaza={plazaSucursal(asig.sucursalId)}
                badge={{ label: 'Envío directo', tone: 'info' }}
                items={itemsDe(asig, productos)}
              />
            ))}
          </div>
        </Grupo>
      )}

      {cadenaForanea.length > 0 && (
        <Grupo
          acento="var(--amber)"
          icono="alt_route"
          titulo={`Consolidación foránea · ${cadenaForanea.length} ${cadenaForanea.length === 1 ? 'plaza' : 'plazas'}`}
          resumen={`${totalPiezas(cadenaForanea)} pzs · se juntan en el camino y bajan en 1 solo envío`}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {cadenaForanea.map((asig, i) => {
              const esConsolidadora = asig.sucursalId === consolidadora.sucursalId;
              return (
                <div key={asig.sucursalId}>
                  <SucursalSubCard
                    compact
                    defaultOpen={false}
                    paso={i + 1}
                    nombre={nombreSucursal(asig.sucursalId)}
                    plaza={plazaSucursal(asig.sucursalId)}
                    badge={
                      esConsolidadora
                        ? { label: 'Consolida y envía a la base', tone: 'amber' }
                        : { label: 'Entrega en ruta', tone: 'amber' }
                    }
                    items={itemsDe(asig, productos)}
                  />
                  <Flecha
                    destacada={esConsolidadora}
                    label={
                      esConsolidadora
                        ? `Envío consolidado a ${nombreBase}`
                        : `Entrega en ${nombreSucursal(cadenaForanea[i + 1].sucursalId)}`
                    }
                  />
                </div>
              );
            })}
          </div>
        </Grupo>
      )}
    </div>
  );
}

function Grupo({
  acento,
  icono,
  titulo,
  resumen,
  children,
}: {
  acento: string;
  icono: string;
  titulo: string;
  resumen: string;
  children: ReactNode;
}) {
  return (
    <div style={{ borderLeft: `3px solid ${acento}`, paddingLeft: 16 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <span className="material-icons" style={{ fontSize: 16, color: acento, alignSelf: 'center' }}>
          {icono}
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: acento }}>{titulo}</span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{resumen}</span>
      </div>
      {children}
    </div>
  );
}

function Flecha({ label, destacada }: { label: string; destacada: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 0 6px 6px' }}>
      <span
        className="material-icons"
        style={{ fontSize: 16, color: destacada ? 'var(--amber)' : 'var(--text-faint)' }}
      >
        {destacada ? 'local_shipping' : 'south'}
      </span>
      <span
        style={{
          fontSize: 11,
          fontWeight: destacada ? 700 : 500,
          color: destacada ? 'var(--amber)' : 'var(--text-muted)',
        }}
      >
        {label}
      </span>
    </div>
  );
}
