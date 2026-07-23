export default function Navbar() {
  return (
    <div
      style={{
        height: 72,
        flexShrink: 0,
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span className="material-icons" style={{ fontSize: 20, color: 'var(--navy)' }}>
          menu
        </span>
        <span style={{ fontSize: 14, fontWeight: 500, color: 'rgb(45,55,72)' }}>
          Pedidos + Cotizaciones / <strong style={{ color: 'var(--text)' }}>Nuevo pedido</strong>
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span className="material-icons" style={{ fontSize: 20, color: 'var(--text-secondary)' }}>
          request_quote
        </span>
        <span className="material-icons" style={{ fontSize: 24, color: 'var(--text-secondary)' }}>
          notifications
        </span>
        <span className="material-icons" style={{ fontSize: 20, color: 'var(--text-secondary)' }}>
          shopping_cart
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 99,
              background: 'var(--border-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span className="material-icons" style={{ fontSize: 18, color: '#fff' }}>
              person
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: '#000', lineHeight: '16px' }}>
              Vanessa Venegas
            </span>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'rgb(45,55,72)', lineHeight: '16px' }}>
              Admin Apymsa
            </span>
          </div>
        </div>
        <span className="material-icons" style={{ fontSize: 20, color: 'var(--text-secondary)' }}>
          logout
        </span>
      </div>
    </div>
  );
}
