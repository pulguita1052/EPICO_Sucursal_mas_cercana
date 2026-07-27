import type { Producto, OpcionEnvio } from '../../data/mock';
import { nombreSucursal, plazaSucursal, STOCK_POR_SUCURSAL } from '../../data/mock';
import type { ResultadoOpcionConTraspasos, ResultadoConsolidacionForanea } from '../../lib/traspasos';
import SucursalSubCard from './SucursalSubCard';
import TraspasosFooter from './TraspasosFooter';
import ConsolidacionForaneaFooter from './ConsolidacionForaneaFooter';

export const OPCION_4_ID = 'opcion-4';
export const OPCION_CONSOLIDACION_ID = 'opcion-consolidacion';

interface OpcionConTraspasosProps {
  resultado: ResultadoOpcionConTraspasos;
  qty: Record<string, number>;
  onQtyChange: (sku: string, qty: number) => void;
  needsRecalc: boolean;
  onRecalcular: () => void;
}

interface OpcionConsolidacionProps {
  resultado: ResultadoConsolidacionForanea;
  qty: Record<string, number>;
  onQtyChange: (sku: string, qty: number) => void;
  needsRecalc: boolean;
  onRecalcular: () => void;
}

interface OpcionesCardProps {
  productos: Producto[];
  opciones: OpcionEnvio[];
  qtyPorOpcion: Record<string, Record<string, number>>;
  selectedOpcion: string;
  onSelectOpcion: (opcionId: string) => void;
  onQtyChange: (opcionId: string, sku: string, qty: number) => void;
  opcion4?: OpcionConTraspasosProps;
  opcionConsolidacion?: OpcionConsolidacionProps;
}

function OpcionHeader({ label, envios, selected, onClick }: { label: string; envios: number; selected: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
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
            boxShadow: selected ? 'inset 0 0 0 7px var(--navy)' : 'inset 0 0 0 1px var(--border-strong)',
          }}
        />
        <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
          {label} · {envios} {envios === 1 ? 'envío' : 'envíos'}
        </span>
      </div>
    </div>
  );
}

function RecalcularBanner({ onRecalcular }: { onRecalcular: () => void }) {
  return (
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
        Editaste una cantidad. Recalcula los traspasos antes de continuar — si ya no se necesitan, las sucursales de
        traspaso se quitan solas.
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
        <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', textTransform: 'uppercase' }}>Recalcular</span>
      </div>
    </div>
  );
}

export default function OpcionesCard({
  productos,
  opciones,
  qtyPorOpcion,
  selectedOpcion,
  onSelectOpcion,
  onQtyChange,
  opcion4,
  opcionConsolidacion,
}: OpcionesCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {opciones.map((opcion, idx) => {
        const qty = qtyPorOpcion[opcion.id] ?? {};
        // Una sucursal se cae de la opción en cuanto todas sus cantidades quedan en 0.
        const sucursalesActivas = opcion.sucursales.filter((s) => s.skus.some((sku) => (qty[sku] ?? 0) > 0));
        const selected = selectedOpcion === opcion.id;

        return (
          <div key={opcion.id} style={{ borderRadius: 10, boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>
            <OpcionHeader
              label={`Opción ${idx + 1}`}
              envios={sucursalesActivas.length}
              selected={selected}
              onClick={() => onSelectOpcion(opcion.id)}
            />
            {selected && (
              <div style={{ padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {sucursalesActivas.map((suc) => (
                  <SucursalSubCard
                    key={suc.sucursalId}
                    nombre={nombreSucursal(suc.sucursalId)}
                    items={suc.skus.map((sku) => {
                      const producto = productos.find((p) => p.sku === sku)!;
                      const stockSucursal = STOCK_POR_SUCURSAL[suc.sucursalId]?.[sku] ?? 0;
                      return {
                        sku,
                        nombre: producto.nombre,
                        existencia: stockSucursal,
                        qty: qty[sku] ?? 0,
                        unitario: producto.unitario,
                        editable: true,
                        maxQty: stockSucursal,
                        onChange: (v) => onQtyChange(opcion.id, sku, Math.min(v, stockSucursal)),
                      };
                    })}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}

      {opcion4?.resultado.viable && (
        <div style={{ borderRadius: 10, boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>
          <OpcionHeader
            label="Opción 4 (sucursal base con traspasos)"
            envios={1 + opcion4.resultado.traspasos.asignaciones.length}
            selected={selectedOpcion === OPCION_4_ID}
            onClick={() => onSelectOpcion(OPCION_4_ID)}
          />
          {selectedOpcion === OPCION_4_ID && (
            <div style={{ padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SucursalSubCard
                nombre={nombreSucursal(opcion4.resultado.baseId)}
                badge={{ label: 'Sucursal que envía a cliente', tone: 'info' }}
                items={productos.map((p) => {
                  const enCajaGris = opcion4.resultado.cajaGris.includes(p.sku);
                  return {
                    sku: p.sku,
                    nombre: p.nombre,
                    existencia: STOCK_POR_SUCURSAL[opcion4.resultado.baseId]?.[p.sku] ?? 0,
                    qty: opcion4.qty[p.sku] ?? 0,
                    unitario: p.unitario,
                    editable: !enCajaGris,
                    unavailable: enCajaGris,
                    onChange: enCajaGris ? undefined : (v) => opcion4.onQtyChange(p.sku, v),
                  };
                })}
                footer={
                  <TraspasosFooter asignaciones={opcion4.resultado.traspasos.asignaciones} productos={productos} />
                }
              />

              {opcion4.needsRecalc && <RecalcularBanner onRecalcular={opcion4.onRecalcular} />}
            </div>
          )}
        </div>
      )}

      {opcionConsolidacion?.resultado.viable && (
        <div style={{ borderRadius: 10, boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>
          <OpcionHeader
            label="Opción 4 (Consolidación Foránea)"
            // La cadena foránea completa cuenta como un único envío a la base.
            envios={1 + opcionConsolidacion.resultado.locales.length + 1}
            selected={selectedOpcion === OPCION_CONSOLIDACION_ID}
            onClick={() => onSelectOpcion(OPCION_CONSOLIDACION_ID)}
          />
          {selectedOpcion === OPCION_CONSOLIDACION_ID && (
            <div style={{ padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SucursalSubCard
                nombre={nombreSucursal(opcionConsolidacion.resultado.baseId)}
                plaza={plazaSucursal(opcionConsolidacion.resultado.baseId)}
                badge={{ label: 'Sucursal que envía a cliente', tone: 'info' }}
                items={productos.map((p) => {
                  const enCajaGris = opcionConsolidacion.resultado.cajaGris.includes(p.sku);
                  return {
                    sku: p.sku,
                    nombre: p.nombre,
                    existencia: STOCK_POR_SUCURSAL[opcionConsolidacion.resultado.baseId]?.[p.sku] ?? 0,
                    qty: opcionConsolidacion.qty[p.sku] ?? 0,
                    unitario: p.unitario,
                    editable: !enCajaGris,
                    unavailable: enCajaGris,
                    onChange: enCajaGris ? undefined : (v) => opcionConsolidacion.onQtyChange(p.sku, v),
                  };
                })}
                footer={
                  <ConsolidacionForaneaFooter resultado={opcionConsolidacion.resultado} productos={productos} />
                }
              />

              {opcionConsolidacion.needsRecalc && (
                <RecalcularBanner onRecalcular={opcionConsolidacion.onRecalcular} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
