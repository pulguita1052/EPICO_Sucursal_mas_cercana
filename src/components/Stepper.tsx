const PASOS: [number, string][] = [
  [1, 'Método de pago'],
  [2, 'Método de envío'],
  [3, 'Revisión del pedido'],
];

export default function Stepper({ step }: { step: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '24px 0', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: 27 }}>
        {PASOS.map(([n, label]) => {
          const active = n === step;
          const done = n < step;
          const bg = active || done ? 'var(--navy)' : 'rgb(226,232,240)';
          const numColor = active || done ? '#fff' : 'var(--text-muted)';
          const textColor = active ? 'var(--text)' : done ? 'var(--navy)' : 'var(--text-faint)';
          return (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 27,
                  height: 27,
                  borderRadius: '50%',
                  background: bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 500, color: numColor }}>{n}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: active ? 600 : 500, color: textColor, whiteSpace: 'nowrap' }}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignSelf: 'stretch', alignItems: 'center' }}>
        <span style={{ fontSize: 21, fontWeight: 600, color: 'var(--text)', textTransform: 'uppercase' }}>
          Información previa del pedido
        </span>
        <div style={{ display: 'flex', gap: 45 }}>
          <span style={{ fontSize: 16, fontWeight: 500, color: '#000' }}>Caja ID: 123456</span>
          <span style={{ fontSize: 16, fontWeight: 500, color: '#000', display: 'flex', alignItems: 'center', gap: 6 }}>
            Cliente: Taller los dos carros
            <span className="material-icons" style={{ fontSize: 16, color: 'var(--danger)' }}>
              error_outline
            </span>
          </span>
          <span style={{ fontSize: 16, fontWeight: 500, color: '#000' }}>Lista Precios: Mayoreo</span>
        </div>
      </div>
    </div>
  );
}
