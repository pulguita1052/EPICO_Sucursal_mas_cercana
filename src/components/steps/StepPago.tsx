export default function StepPago() {
  return (
    <div>
      <div style={{ padding: '10px 0' }}>
        <span style={{ fontSize: 18, fontWeight: 600, color: 'rgb(40,42,58)', textTransform: 'uppercase' }}>
          Método de pago
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 40, padding: '16px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 372 }}>
          <Dropdown label="Concesión" value="CONTADO (0)" />
          <Dropdown label="Forma de pago" value="(99) Por definir" />
          <span style={{ fontSize: 14, color: '#000', textAlign: 'justify' }}>
            NOTA: En caso de retención por buró de crédito, el pedido no se retendrá en sucursal y se venderá a
            contado.
          </span>
        </div>
        <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', textTransform: 'uppercase' }}>Sumario</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <SumarioRow label="Descuentos" value="-$82.20" />
            <SumarioRow label="Impuestos I.V.A." value="$614.15" />
            <SumarioRow label="Kms aplicados" value="-$0.00" />
            <SumarioRow label="Pago puntual" value="-10%" last />
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid var(--border-strong)' }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>Total</span>
              <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--navy)' }}>$6,141.50</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Dropdown({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span style={{ fontSize: 16, fontWeight: 500, color: '#000', textTransform: 'uppercase' }}>{label}</span>
      <div
        style={{
          marginTop: 8,
          height: 30,
          border: '1px solid #000',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '5px 10px',
        }}
      >
        <span style={{ fontSize: 14, color: '#000' }}>{value}</span>
        <span className="material-icons" style={{ fontSize: 16, color: '#000' }}>
          arrow_drop_down
        </span>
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
