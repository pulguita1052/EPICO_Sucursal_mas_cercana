import { useState } from 'react';
import type { Producto } from '../../data/mock';
import type { ResultadoTraspaso } from '../../lib/traspasos';
import { nombreSucursal, STOCK_POR_SUCURSAL } from '../../data/mock';
import SucursalSubCard from './SucursalSubCard';

interface PredefinidaCardProps {
  productos: Producto[];
  nombreSucursalPredefinida: string;
  stockPropio: Record<string, number>;
  qty: Record<string, number>;
  onQtyChange: (sku: string, qty: number) => void;
  traspasos: ResultadoTraspaso;
  needsRecalc: boolean;
  onRecalcular: () => void;
}

export default function PredefinidaCard({
  productos,
  nombreSucursalPredefinida,
  stockPropio,
  qty,
  onQtyChange,
  traspasos,
  needsRecalc,
  onRecalcular,
}: PredefinidaCardProps) {
  const [infoOpen, setInfoOpen] = useState(true);
  const requiereTraspasos = traspasos.asignaciones.length > 0;
  const envios = 1 + traspasos.asignaciones.length;

  return (
    <>
      <div style={{ border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 32px', marginBottom: 24 }}>
        <div
          onClick={() => setInfoOpen((o) => !o)}
          style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 32 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="material-icons" style={{ fontSize: 18, color: 'var(--navy)' }}>
              info
            </span>
            <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--navy)' }}>
              Información adicional sobre estas opciones
            </span>
          </div>
          <span
            className="material-icons"
            style={{ fontSize: 24, color: 'var(--text)', transform: infoOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            expand_more
          </span>
        </div>
        {infoOpen && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 0' }}>
            <InfoBullet>
              Debido a la configuración del cliente, solo se muestra la opción de la sucursal asignada.
            </InfoBullet>
            {requiereTraspasos && (
              <InfoBullet>
                El tiempo de entrega se verá afectado porque se requieren traspasos por falta de existencia.
              </InfoBullet>
            )}
          </div>
        )}
      </div>

      <div style={{ borderRadius: 10, boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>
        <div
          style={{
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
                boxShadow: 'inset 0 0 0 7px var(--navy)',
              }}
            />
            <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
              Opción única · {envios} {envios === 1 ? 'envío' : 'envíos'}
            </span>
          </div>
        </div>

        <div style={{ padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SucursalSubCard
            nombre={nombreSucursalPredefinida}
            distanciaKm={14.6}
            tiempoEntrega="2 horas"
            tipoEnvio="Express"
            badge={
              requiereTraspasos ? { label: 'Requiere traspasos por falta de existencia', tone: 'danger' } : undefined
            }
            items={productos.map((p) => ({
              sku: p.sku,
              nombre: p.nombre,
              existencia: stockPropio[p.sku] ?? 0,
              qty: qty[p.sku] ?? 0,
              unitario: p.unitario,
              editable: true,
              onChange: (v) => onQtyChange(p.sku, v),
            }))}
          />

          {traspasos.asignaciones.map((asig) => (
            <SucursalSubCard
              key={asig.sucursalId}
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

          {needsRecalc && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'var(--danger-bg)',
                borderRadius: 8,
                padding: '12px 16px',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--danger)' }}>
                Editaste una cantidad. Recalcula los traspasos antes de continuar — si ya no se necesitan, las
                sucursales de traspaso se quitan solas.
              </span>
              <div
                onClick={onRecalcular}
                style={{
                  cursor: 'pointer',
                  height: 34,
                  padding: '0 18px',
                  background: 'var(--navy)',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  flexShrink: 0,
                  marginLeft: 16,
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', textTransform: 'uppercase' }}>
                  Recalcular
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function InfoBullet({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'var(--text-secondary)',
          marginTop: 7,
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{children}</span>
    </div>
  );
}
