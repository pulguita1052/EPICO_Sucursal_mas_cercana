import type { Producto, OpcionEnvio } from '../../data/mock';
import type {
  ResultadoTraspaso,
  ResultadoOpcionConTraspasos,
  ResultadoConsolidacionForanea,
} from '../../lib/traspasos';
import PredefinidaCard from './PredefinidaCard';
import OpcionesCard from './OpcionesCard';

export type Escenario = 'predefinida' | 'seleccion' | 'consolidacionForanea';
export type TabEnvio = 'pickup' | 'domicilio';

interface StepEnvioProps {
  tab: TabEnvio;
  onTabChange: (tab: TabEnvio) => void;
  scenario: Escenario;
  onScenarioChange: (scenario: Escenario) => void;

  productos: Producto[];
  nombreSucursalPredefinida: string;
  stockPropio: Record<string, number>;
  qtyPre: Record<string, number>;
  onQtyPreChange: (sku: string, qty: number) => void;
  traspasosPre: ResultadoTraspaso;
  needsRecalcPre: boolean;
  onRecalcularPre: () => void;

  opciones: OpcionEnvio[];
  qtyPorOpcion: Record<string, Record<string, number>>;
  selectedOpcion: string;
  onSelectOpcion: (opcionId: string) => void;
  onQtySelChange: (opcionId: string, sku: string, qty: number) => void;

  opcion4Resultado: ResultadoOpcionConTraspasos;
  qtyOpcion4: Record<string, number>;
  onQtyOpcion4Change: (sku: string, qty: number) => void;
  needsRecalcOpcion4: boolean;
  onRecalcularOpcion4: () => void;

  consolidacionResultado: ResultadoConsolidacionForanea;
  qtyConsolidacion: Record<string, number>;
  onQtyConsolidacionChange: (sku: string, qty: number) => void;
  needsRecalcConsolidacion: boolean;
  onRecalcularConsolidacion: () => void;
}

const TABS: { id: TabEnvio; label: string }[] = [
  { id: 'pickup', label: 'Pickup' },
  { id: 'domicilio', label: 'Envío a domicilio' },
];

const ESCENARIOS: { id: Escenario; label: string }[] = [
  { id: 'predefinida', label: 'Sucursal predefinida' },
  { id: 'seleccion', label: 'Selección de opciones' },
  { id: 'consolidacionForanea', label: 'Consolidación Foránea' },
];

export default function StepEnvio(props: StepEnvioProps) {
  const { tab, onTabChange, scenario, onScenarioChange } = props;

  return (
    <div>
      <div style={{ padding: '10px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 18, fontWeight: 600, color: 'rgb(40,42,58)', textTransform: 'uppercase' }}>
          Método de envío
        </span>
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
        {TABS.map((t) => (
          <div
            key={t.id}
            onClick={() => onTabChange(t.id)}
            style={{
              cursor: 'pointer',
              padding: '10px 10px 20px 10px',
              borderBottom: tab === t.id ? '2px solid var(--navy)' : '2px solid transparent',
            }}
          >
            <span
              style={{
                fontSize: 16,
                fontWeight: 500,
                color: tab === t.id ? 'var(--navy)' : 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              {t.label}
            </span>
          </div>
        ))}
      </div>

      {tab === 'pickup' && (
        <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-faint)', fontSize: 14 }}>
          Vista de Pickup fuera del alcance de este prototipo.
        </div>
      )}

      {tab === 'domicilio' && (
        <div style={{ padding: '20px 0' }}>
          {/* Selector de escenario: no existe en producción (vendría de la config del cliente),
              se agrega aquí solo para poder demostrar ambos flujos en el prototipo. */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {ESCENARIOS.map((e) => (
              <div
                key={e.id}
                onClick={() => onScenarioChange(e.id)}
                style={{
                  cursor: 'pointer',
                  padding: '8px 16px',
                  borderRadius: 999,
                  background: scenario === e.id ? 'var(--navy)' : '#fff',
                  border: '1px solid var(--navy)',
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: scenario === e.id ? '#fff' : 'var(--navy)',
                  }}
                >
                  {e.label}
                </span>
              </div>
            ))}
          </div>

          {scenario === 'predefinida' && (
            <PredefinidaCard
              productos={props.productos}
              nombreSucursalPredefinida={props.nombreSucursalPredefinida}
              stockPropio={props.stockPropio}
              qty={props.qtyPre}
              onQtyChange={props.onQtyPreChange}
              traspasos={props.traspasosPre}
              needsRecalc={props.needsRecalcPre}
              onRecalcular={props.onRecalcularPre}
            />
          )}

          {scenario === 'seleccion' && (
            <OpcionesCard
              productos={props.productos}
              opciones={props.opciones}
              qtyPorOpcion={props.qtyPorOpcion}
              selectedOpcion={props.selectedOpcion}
              onSelectOpcion={props.onSelectOpcion}
              onQtyChange={props.onQtySelChange}
              opcion4={{
                resultado: props.opcion4Resultado,
                qty: props.qtyOpcion4,
                onQtyChange: props.onQtyOpcion4Change,
                needsRecalc: props.needsRecalcOpcion4,
                onRecalcular: props.onRecalcularOpcion4,
              }}
            />
          )}

          {scenario === 'consolidacionForanea' && (
            <OpcionesCard
              productos={props.productos}
              opciones={props.opciones}
              qtyPorOpcion={props.qtyPorOpcion}
              selectedOpcion={props.selectedOpcion}
              onSelectOpcion={props.onSelectOpcion}
              onQtyChange={props.onQtySelChange}
              opcionConsolidacion={{
                resultado: props.consolidacionResultado,
                qty: props.qtyConsolidacion,
                onQtyChange: props.onQtyConsolidacionChange,
                needsRecalc: props.needsRecalcConsolidacion,
                onRecalcular: props.onRecalcularConsolidacion,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
