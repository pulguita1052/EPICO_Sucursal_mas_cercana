interface FooterProps {
  showBack: boolean;
  showSubtotal: boolean;
  nextLabel: string;
  nextDisabled?: boolean;
  nextDisabledReason?: string;
  onBack: () => void;
  onNext: () => void;
}

export default function Footer({
  showBack,
  showSubtotal,
  nextLabel,
  nextDisabled,
  nextDisabledReason,
  onBack,
  onNext,
}: FooterProps) {
  return (
    <div
      style={{
        borderTop: '1px solid var(--border-strong)',
        padding: '16px 61px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        alignItems: 'flex-end',
      }}
    >
      {showSubtotal && (
        <div style={{ display: 'flex', gap: 32 }}>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            Descuento <strong style={{ color: 'var(--text)' }}>$20.00</strong>
          </span>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            IVA <strong style={{ color: 'var(--text)' }}>$15.00</strong>
          </span>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            Kms aplicados <strong style={{ color: 'var(--text)' }}>$0.00</strong>
          </span>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            Total del pedido <strong style={{ color: 'var(--navy)', fontSize: 16 }}>$6,061.00</strong>
          </span>
        </div>
      )}
      {nextDisabled && nextDisabledReason && (
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--danger)' }}>{nextDisabledReason}</span>
      )}
      <div style={{ display: 'flex', gap: 16 }}>
        {showBack && (
          <div
            onClick={onBack}
            style={{
              cursor: 'pointer',
              height: 40,
              padding: '0 24px',
              border: '1px solid var(--navy)',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)', textTransform: 'uppercase' }}>
              Regresar
            </span>
          </div>
        )}
        <div
          onClick={nextDisabled ? undefined : onNext}
          style={{
            cursor: nextDisabled ? 'not-allowed' : 'pointer',
            height: 40,
            padding: '0 24px',
            background: nextDisabled ? 'var(--border-strong)' : 'var(--navy)',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: nextDisabled ? 'var(--text-muted)' : '#fff',
              textTransform: 'uppercase',
            }}
          >
            {nextLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
