import { useState, type ReactNode } from 'react';

export interface ItemRow {
  sku: string;
  nombre: string;
  existencia: number;
  qty: number;
  unitario: number;
  editable: boolean;
  maxQty?: number;
  onChange?: (qty: number) => void;
  /** Sin existencia en esta sucursal — se muestra en gris y no participa de la opción. */
  unavailable?: boolean;
}

interface SucursalSubCardProps {
  nombre: string;
  /** Plaza/estado de la sucursal, en gris junto al nombre. */
  plaza?: string;
  distanciaKm?: number;
  tiempoEntrega?: string;
  tipoEnvio?: string;
  badge?: { label: string; tone: 'danger' | 'info' | 'amber' };
  items: ItemRow[];
  defaultOpen?: boolean;
  /** Contenido extra debajo de la tabla (p. ej. traspasos anidados de esta sucursal). */
  footer?: ReactNode;
  /** Versión más chica/liviana, para renderizar anidada dentro de otra tarjeta. */
  compact?: boolean;
  /** Marcador de orden dentro de una cadena de consolidación (1, 2, 3…). */
  paso?: number;
}

const BADGE_TONES = {
  danger: { color: 'var(--danger)', background: 'var(--danger-bg)' },
  info: { color: 'var(--info-blue)', background: 'rgba(30,136,229,0.1)' },
  amber: { color: 'var(--amber)', background: 'var(--amber-bg)' },
} as const;

export default function SucursalSubCard({
  nombre,
  plaza,
  distanciaKm,
  tiempoEntrega,
  tipoEnvio,
  badge,
  items,
  defaultOpen = true,
  footer,
  compact = false,
  paso,
}: SucursalSubCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  const iconSize = compact ? 16 : 20;
  const nombreSize = compact ? 14 : 16;
  const headerHeight = compact ? 26 : 32;
  const rowHeight = compact ? 36 : 44;
  const cellSize = compact ? 12 : 13;

  return (
    <div
      style={
        compact
          ? { padding: 0 }
          : { border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 20px 20px' }
      }
    >
      <div
        onClick={() => setOpen((o) => !o)}
        style={{
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: headerHeight,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 8 : 12, minWidth: 0 }}>
          {paso !== undefined ? (
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: 'var(--amber)',
                color: '#fff',
                fontSize: 11,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {paso}
            </span>
          ) : (
            <span className="material-icons" style={{ fontSize: iconSize, color: 'var(--navy)' }}>
              storefront
            </span>
          )}
          <span style={{ fontSize: nombreSize, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap' }}>
            {nombre}
          </span>
          {plaza && (
            <span style={{ fontSize: compact ? 11 : 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {plaza}
            </span>
          )}
          {badge && (
            <span
              style={{
                fontSize: compact ? 11 : 12,
                fontWeight: 600,
                color: BADGE_TONES[badge.tone].color,
                background: BADGE_TONES[badge.tone].background,
                padding: compact ? '2px 6px' : '3px 8px',
                borderRadius: 4,
                whiteSpace: 'nowrap',
              }}
            >
              {badge.label}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: compact ? 12 : 14, color: 'rgb(23,25,35)' }}>
            ({items.length} ARTÍCULOS)
          </span>
          <span
            className="material-icons"
            style={{
              fontSize: compact ? 18 : 22,
              color: 'var(--text)',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          >
            expand_more
          </span>
        </div>
      </div>

      {open && (
        <>
          {(distanciaKm !== undefined || tiempoEntrega || tipoEnvio) && (
            <div style={{ display: 'flex', gap: 30, alignItems: 'center', height: 30, marginTop: 10 }}>
              {tiempoEntrega && (
                <span style={{ fontSize: 14, color: 'rgb(23,25,35)' }}>
                  Entrega estimada: <strong style={{ color: 'var(--navy)' }}>{tiempoEntrega}</strong>
                </span>
              )}
              {distanciaKm !== undefined && (
                <span style={{ fontSize: 14, color: 'rgb(23,25,35)' }}>
                  Distancia: <strong style={{ color: 'var(--navy)' }}>{distanciaKm} km</strong>
                </span>
              )}
              {tipoEnvio && (
                <span style={{ fontSize: 14, color: 'rgb(23,25,35)' }}>
                  Tipo de envío: <strong style={{ color: 'var(--navy)' }}>{tipoEnvio}</strong>
                </span>
              )}
            </div>
          )}

          <div style={{ marginTop: compact ? 8 : 16, border: '1px solid var(--border)', borderRadius: 5, overflow: 'hidden' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '40px minmax(140px,1fr) 80px 70px 80px',
                background: 'var(--surface)',
              }}
            >
              <span />
              <span style={{ padding: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Descripción
              </span>
              <span
                style={{
                  padding: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                Existencia
              </span>
              <span
                style={{
                  padding: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                Cantidad
              </span>
              <span
                style={{
                  padding: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                Total
              </span>
            </div>
            {items.map((row) => (
              <div
                key={row.sku}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '40px minmax(140px,1fr) 80px 70px 80px',
                  borderTop: '1px solid var(--border)',
                  alignItems: 'center',
                  height: rowHeight,
                  opacity: row.unavailable ? 0.55 : 1,
                }}
              >
                <span
                  className="material-icons"
                  style={{ padding: 8, textAlign: 'center', fontSize: 16, color: 'var(--text-faint)' }}
                >
                  inventory_2
                </span>
                <span
                  title={row.nombre}
                  style={{
                    padding: 8,
                    fontSize: cellSize,
                    color: 'var(--text)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {row.nombre}
                </span>
                <span style={{ padding: 8, textAlign: 'center', fontSize: cellSize, color: 'var(--text)' }}>
                  {row.existencia}
                </span>
                {row.unavailable ? (
                  <span style={{ padding: 8, display: 'flex', justifyContent: 'center' }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                        background: 'var(--surface)',
                        padding: '3px 6px',
                        borderRadius: 4,
                      }}
                    >
                      Caja gris
                    </span>
                  </span>
                ) : row.editable ? (
                  <span style={{ padding: 8, display: 'flex', justifyContent: 'center' }}>
                    <input
                      type="number"
                      min={0}
                      max={row.maxQty}
                      value={row.qty}
                      onChange={(e) => row.onChange?.(Math.max(0, parseInt(e.target.value) || 0))}
                      style={{
                        width: 60,
                        height: 28,
                        border: '1px solid var(--border-strong)',
                        borderRadius: 4,
                        textAlign: 'center',
                        fontSize: 13,
                      }}
                    />
                  </span>
                ) : (
                  <span style={{ padding: 8, textAlign: 'center', fontSize: cellSize, color: 'var(--text)' }}>
                    {row.qty}
                  </span>
                )}
                <span style={{ padding: 8, textAlign: 'center', fontSize: cellSize, fontWeight: 600, color: 'var(--text)' }}>
                  {row.unavailable ? '—' : `$${(row.qty * row.unitario).toLocaleString('es-MX')}`}
                </span>
              </div>
            ))}
          </div>

          {footer}
        </>
      )}
    </div>
  );
}
