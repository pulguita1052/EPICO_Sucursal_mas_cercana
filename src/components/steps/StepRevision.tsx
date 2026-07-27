import type { Escenario } from '../envio/StepEnvio';
import { OPCION_4_ID, OPCION_CONSOLIDACION_ID } from '../envio/OpcionesCard';
import type { OpcionEnvio } from '../../data/mock';
import type {
  ResultadoTraspaso,
  ResultadoOpcionConTraspasos,
  ResultadoConsolidacionForanea,
} from '../../lib/traspasos';
import { nombreSucursal } from '../../data/mock';

interface Envio {
  nombre: string;
  detalle: string;
}

interface StepRevisionProps {
  scenario: Escenario;
  nombreSucursalPredefinida: string;
  traspasosPre: ResultadoTraspaso;
  qtyPre: Record<string, number>;
  opciones: OpcionEnvio[];
  selectedOpcion: string;
  qtyPorOpcion: Record<string, Record<string, number>>;
  opcion4Resultado: ResultadoOpcionConTraspasos;
  consolidacionResultado: ResultadoConsolidacionForanea;
}

export default function StepRevision({
  scenario,
  nombreSucursalPredefinida,
  traspasosPre,
  qtyPre,
  opciones,
  selectedOpcion,
  qtyPorOpcion,
  opcion4Resultado,
  consolidacionResultado,
}: StepRevisionProps) {
  const envios: Envio[] =
    scenario === 'predefinida'
      ? [
          {
            nombre: nombreSucursalPredefinida,
            detalle: `${Object.keys(qtyPre).length} artículos · Entrega estimada 2 horas`,
          },
          ...traspasosPre.asignaciones.map((a) => ({
            nombre: nombreSucursal(a.sucursalId),
            detalle: `${a.piezas.length} artículos · Traspaso entrante`,
          })),
        ]
      : selectedOpcion === OPCION_4_ID
        ? [
            { nombre: nombreSucursal(opcion4Resultado.baseId), detalle: 'Sucursal que envía a cliente' },
            ...opcion4Resultado.traspasos.asignaciones.map((a) => ({
              nombre: nombreSucursal(a.sucursalId),
              detalle: `${a.piezas.length} artículos · Traspaso entrante`,
            })),
          ]
        : selectedOpcion === OPCION_CONSOLIDACION_ID
          ? [
              { nombre: nombreSucursal(consolidacionResultado.baseId), detalle: 'Sucursal que envía a cliente' },
              ...consolidacionResultado.locales.map((a) => ({
                nombre: nombreSucursal(a.sucursalId),
                detalle: `${a.piezas.length} artículos · Traspaso local`,
              })),
              // La cadena foránea baja en un solo envío: se lista como una sola
              // entrega, a cargo de la sucursal consolidadora.
              ...(consolidacionResultado.cadenaForanea.length > 0
                ? [
                    {
                      nombre: nombreSucursal(
                        consolidacionResultado.cadenaForanea[consolidacionResultado.cadenaForanea.length - 1]
                          .sucursalId,
                      ),
                      detalle: `Envío consolidado · ${consolidacionResultado.cadenaForanea.length} ${
                        consolidacionResultado.cadenaForanea.length === 1 ? 'plaza foránea' : 'plazas foráneas'
                      }`,
                    },
                  ]
                : []),
            ]
          : (() => {
              const opcion = opciones.find((o) => o.id === selectedOpcion);
              const qty = qtyPorOpcion[selectedOpcion] ?? {};
              if (!opcion) return [];
              return opcion.sucursales
                .filter((s) => s.skus.some((sku) => (qty[sku] ?? 0) > 0))
                .map((s) => ({ nombre: nombreSucursal(s.sucursalId), detalle: `${s.skus.length} artículos` }));
            })();

  const metodoLabel =
    scenario === 'predefinida'
      ? 'Sucursal predefinida'
      : scenario === 'consolidacionForanea'
        ? 'Consolidación Foránea'
        : 'Selección de opciones';

  return (
    <div style={{ width: '100%', padding: '16px 0 40px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 20 }}>
        <span style={{ fontSize: 24, fontWeight: 600, color: 'var(--text)', textTransform: 'uppercase' }}>
          Revisión del pedido
        </span>
        <span style={{ fontSize: 16, color: 'var(--text-secondary)' }}>
          Verifica los artículos, método de pago y envío para una mejor experiencia para el cliente.
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', gap: 32 }}>
            <span style={{ fontSize: 14, color: 'var(--text)' }}>
              Caja ID <strong style={{ color: 'var(--info-blue)' }}>123456</strong>
            </span>
            <span style={{ fontSize: 14, color: 'rgb(23,25,35)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="material-icons" style={{ fontSize: 16 }}>
                calendar_today
              </span>
              7 septiembre 2022
            </span>
            <span style={{ fontSize: 14, color: 'rgb(23,25,35)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="material-icons" style={{ fontSize: 16 }}>
                inventory
              </span>
              {Object.keys(qtyPre).length} artículos
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: 'rgb(23,25,35)' }}>Método de pago</span>
            <CampoFila label="Concesión" value="CONTADO 0 DÍAS" uppercase />
            <CampoFila label="Forma de pago" value="Tarjetas de crédito" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: 'rgb(23,25,35)' }}>Entrega</span>
            <div style={{ display: 'flex' }}>
              <span style={{ width: 180, fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
                Método(s) de envío
              </span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--navy)',
                  background: 'var(--border)',
                  padding: '3px 10px',
                  borderRadius: 4,
                }}
              >
                {metodoLabel} ({envios.length} {envios.length === 1 ? 'envío' : 'envíos'})
              </span>
            </div>
            <CampoFila label="Dirección de entrega" value="C. Nicolás Régules 496 No. 123 - B Moderna Col. Jalisco, México" />
            <div style={{ display: 'flex' }}>
              <span style={{ width: 180, flexShrink: 0, fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
                Datos de contacto
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 40 }}>
                  <span style={{ fontSize: 14, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="material-icons" style={{ fontSize: 16 }}>
                      mail
                    </span>
                    taller2carros@gmail.com
                  </span>
                  <span style={{ fontSize: 14, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="material-icons" style={{ fontSize: 16 }}>
                      call
                    </span>
                    33 3012 6750
                  </span>
                </div>
                <span style={{ fontSize: 14, color: 'var(--info-blue)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="material-icons" style={{ fontSize: 16 }}>
                    person
                  </span>
                  Entregar a: Juanito Alcachofa
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ flex: '0 1 320px', minWidth: 260, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 20, fontWeight: 600, color: 'var(--text)', textTransform: 'uppercase' }}>Sumario</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <SumarioRow label="Descuentos" value="-$1,248.00" />
            <SumarioRow label="Impuestos I.V.A." value="$1,825.12" />
            <SumarioRow label="Kms aplicados" value="-$78.00" />
            <SumarioRow label="Pago puntual" value="-10%" last />
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid var(--border-strong)' }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--navy)' }}>TOTAL</span>
              <span style={{ fontSize: 26, fontWeight: 600, color: 'var(--navy)' }}>$4,578.61</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid var(--border)',
            padding: '14px 0',
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 600, color: 'rgb(40,42,58)', textTransform: 'uppercase' }}>
            Desglose de mini cajas
          </span>
          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--navy)', textTransform: 'uppercase' }}>
            0/{envios.length} enviadas
          </span>
        </div>
        {envios.map((envio, i) => (
          <div
            key={i}
            style={{
              border: '1px solid var(--border-strong)',
              borderRadius: 10,
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: i > 0 ? 12 : 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span className="material-icons" style={{ fontSize: 22, color: 'var(--navy)' }}>
                local_shipping
              </span>
              <div>
                <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', display: 'block' }}>
                  {envio.nombre} · Envío a domicilio
                </span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{envio.detalle}</span>
              </div>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--danger)',
                background: 'var(--danger-bg)',
                padding: '4px 10px',
                borderRadius: 4,
              }}
            >
              Pendiente de envío
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CampoFila({ label, value, uppercase }: { label: string; value: string; uppercase?: boolean }) {
  return (
    <div style={{ display: 'flex' }}>
      <span style={{ width: 180, flexShrink: 0, fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <span style={{ fontSize: 14, color: 'rgb(23,25,35)', textTransform: uppercase ? 'uppercase' : undefined }}>
        {value}
      </span>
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
