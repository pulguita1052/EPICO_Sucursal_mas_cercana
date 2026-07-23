import type { Producto } from '../../data/mock';

const CANT_DEMO: Record<string, number> = { P1: 12, P2: 8, P3: 5, P4: 20, P5: 7 };

export default function StepCarrito({ productos }: { productos: Producto[] }) {
  const rows = productos.map((p) => ({ ...p, qty: CANT_DEMO[p.sku] ?? 0 }));

  return (
    <div style={{ padding: '24px 0 40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24, fontWeight: 600, color: 'var(--text)' }}>Taller los dos Carros</span>
          <span className="material-icons" style={{ fontSize: 20, color: 'var(--danger)' }}>
            error_outline
          </span>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          <span style={{ fontSize: 18, fontWeight: 500, color: '#000' }}>Lista Precios: Mayoreo</span>
          <span style={{ fontSize: 18, fontWeight: 600, color: '#000' }}>Kms disponibles: 10,000</span>
        </div>
      </div>

      <div style={{ border: '1px solid var(--border)', borderRadius: 5, overflow: 'hidden', marginTop: 20 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '40px minmax(140px,1fr) 80px 70px 80px 40px',
            background: 'var(--surface)',
          }}
        >
          <span />
          <span style={{ padding: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Descripción
          </span>
          <span style={{ padding: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'center' }}>
            Existencia
          </span>
          <span style={{ padding: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'center' }}>
            Cantidad
          </span>
          <span style={{ padding: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'center' }}>
            Total
          </span>
          <span />
        </div>
        {rows.map((row) => (
          <div
            key={row.sku}
            style={{
              display: 'grid',
              gridTemplateColumns: '40px minmax(140px,1fr) 80px 70px 80px 40px',
              borderTop: '1px solid var(--border)',
              alignItems: 'center',
              height: 44,
            }}
          >
            <span className="material-icons" style={{ padding: 8, textAlign: 'center', fontSize: 16, color: 'var(--text-faint)' }}>
              inventory_2
            </span>
            <span
              title={row.nombre}
              style={{ padding: 8, fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              {row.nombre}
            </span>
            <span style={{ padding: 8, textAlign: 'center', fontSize: 13, color: 'var(--text)' }}>{row.qty}</span>
            <span style={{ padding: 8, textAlign: 'center', fontSize: 13, color: 'var(--text)' }}>{row.qty}</span>
            <span style={{ padding: 8, textAlign: 'center', fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
              ${(row.qty * row.unitario).toLocaleString('es-MX')}
            </span>
            <span className="material-icons" style={{ padding: 8, textAlign: 'center', fontSize: 16, color: 'var(--text-faint)', cursor: 'pointer' }}>
              close
            </span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '24px 0' }}>
        <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 20, fontWeight: 600, color: 'var(--text)', textTransform: 'uppercase' }}>Sumario</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <SumarioRow label="Descuentos" value="-$1,248.00" />
            <SumarioRow label="Impuestos I.V.A." value="$1,825.12" />
            <SumarioRow label="Kms aplicados" value="-$78.00" last />
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid var(--border-strong)' }}>
              <span style={{ fontSize: 20, fontWeight: 600, color: 'var(--text)' }}>TOTAL</span>
              <span style={{ fontSize: 30, fontWeight: 600, color: 'var(--navy)' }}>$4,578.61</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SumarioRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '8px 0',
        borderBottom: last ? undefined : '1px solid var(--border)',
      }}
    >
      <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: 14, color: 'var(--text)' }}>{value}</span>
    </div>
  );
}
