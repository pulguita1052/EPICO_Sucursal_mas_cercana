const SIDEBAR_LINKS: { icon: string; label: string; active?: boolean }[] = [
  { icon: 'account_circle', label: 'Listado de clientes' },
  { icon: 'inventory', label: 'Catálogo' },
  { icon: 'local_shipping', label: 'Pedidos + Cotizaciones', active: true },
  { icon: 'near_me', label: 'Rutas + Agenda' },
  { icon: 'paid', label: 'Historial de pagos' },
  { icon: 'account_balance_wallet', label: 'Crédito' },
  { icon: 'insights', label: 'Mi desempeño' },
  { icon: 'markunread_mailbox', label: 'Quejas y sugerencias' },
  { icon: 'local_shipping', label: 'Digitalización de entrega' },
  { icon: 'manage_search', label: 'Históricos' },
  { icon: 'support_agent', label: 'Soporte' },
  { icon: 'contact_page', label: 'Directorio de UDN' },
  { icon: 'settings', label: 'Configuración' },
];

export default function Sidebar() {
  return (
    <div style={{ width: 260, flexShrink: 0, background: 'var(--navy)', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          height: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          gap: 8,
        }}
      >
        {/* Logo real pendiente: sustituir por el archivo de marca PYMSA */}
        <span style={{ color: '#fff', fontWeight: 700, fontSize: 20, letterSpacing: 1 }}>PYMSA</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '16px 24px', overflowY: 'auto' }}>
        {SIDEBAR_LINKS.map((link, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 20 }}>
            <span
              className="material-icons"
              style={{ fontSize: 20, lineHeight: '20px', color: '#fff', width: 20, flexShrink: 0 }}
            >
              {link.icon}
            </span>
            <span
              style={{
                fontSize: 16,
                lineHeight: '20px',
                color: '#fff',
                fontWeight: link.active ? 700 : 400,
                whiteSpace: 'nowrap',
              }}
            >
              {link.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
