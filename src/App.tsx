import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Stepper from './components/Stepper';
import Footer from './components/Footer';
import StepCarrito from './components/steps/StepCarrito';
import StepPago from './components/steps/StepPago';
import StepRevision from './components/steps/StepRevision';
import StepEnvio, { type Escenario, type TabEnvio } from './components/envio/StepEnvio';
import {
  PRODUCTOS,
  SUCURSALES,
  SUCURSAL_PREDEFINIDA_ID,
  STOCK_POR_SUCURSAL,
  QTY_PRE_INICIAL,
  QTY_SEL_BASE,
  OPCIONES_ENVIO,
  nombreSucursal,
} from './data/mock';
import { calcularFaltante, calcularTraspasos, type ResultadoTraspaso } from './lib/traspasos';

const stockPredefinida = STOCK_POR_SUCURSAL[SUCURSAL_PREDEFINIDA_ID];

function traspasosIniciales(): ResultadoTraspaso {
  const faltante = calcularFaltante(QTY_PRE_INICIAL, stockPredefinida);
  return calcularTraspasos(faltante, SUCURSALES, STOCK_POR_SUCURSAL, [SUCURSAL_PREDEFINIDA_ID]);
}

function qtySelInicial(): Record<string, Record<string, number>> {
  const base: Record<string, Record<string, number>> = {};
  for (const opcion of OPCIONES_ENVIO) base[opcion.id] = { ...QTY_SEL_BASE };
  return base;
}

export default function App() {
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState<TabEnvio>('domicilio');
  const [scenario, setScenario] = useState<Escenario>('predefinida');

  const [qtyPre, setQtyPre] = useState<Record<string, number>>(QTY_PRE_INICIAL);
  const [traspasosPre, setTraspasosPre] = useState<ResultadoTraspaso>(traspasosIniciales);
  const [needsRecalcPre, setNeedsRecalcPre] = useState(false);

  const [qtyPorOpcion, setQtyPorOpcion] = useState(qtySelInicial);
  const [selectedOpcion, setSelectedOpcion] = useState(OPCIONES_ENVIO[0].id);

  function asignadoPorSku(traspasos: ResultadoTraspaso): Record<string, number> {
    const asignado: Record<string, number> = {};
    for (const asig of traspasos.asignaciones) {
      for (const pieza of asig.piezas) {
        asignado[pieza.sku] = (asignado[pieza.sku] ?? 0) + pieza.qty;
      }
    }
    return asignado;
  }

  function handleQtyPreChange(sku: string, qty: number) {
    const nuevo = { ...qtyPre, [sku]: qty };
    setQtyPre(nuevo);
    const asignado = asignadoPorSku(traspasosPre);
    const cubierto = (stockPredefinida[sku] ?? 0) + (asignado[sku] ?? 0);
    if (qty > cubierto) setNeedsRecalcPre(true);
  }

  function handleRecalcularPre() {
    const faltante = calcularFaltante(qtyPre, stockPredefinida);
    setTraspasosPre(calcularTraspasos(faltante, SUCURSALES, STOCK_POR_SUCURSAL, [SUCURSAL_PREDEFINIDA_ID]));
    setNeedsRecalcPre(false);
  }

  function handleQtySelChange(opcionId: string, sku: string, qty: number) {
    setQtyPorOpcion((prev) => ({ ...prev, [opcionId]: { ...prev[opcionId], [sku]: qty } }));
  }

  const goNextBloqueado = step === 2 && tab === 'domicilio' && scenario === 'predefinida' && needsRecalcPre;

  function goNext() {
    if (goNextBloqueado) return;
    setStep((s) => Math.min(3, s + 1));
  }
  function goBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 0 60px 0' }}>
          <div style={{ width: '100%', maxWidth: 1060, padding: '0 32px' }}>
            {step === 0 && <StepCarrito productos={PRODUCTOS} />}

            {step > 0 && (
              <>
                <Stepper step={step} />
                {step === 1 && <StepPago />}
                {step === 2 && (
                  <StepEnvio
                    tab={tab}
                    onTabChange={setTab}
                    scenario={scenario}
                    onScenarioChange={setScenario}
                    productos={PRODUCTOS}
                    nombreSucursalPredefinida={nombreSucursal(SUCURSAL_PREDEFINIDA_ID)}
                    stockPropio={stockPredefinida}
                    qtyPre={qtyPre}
                    onQtyPreChange={handleQtyPreChange}
                    traspasosPre={traspasosPre}
                    needsRecalcPre={needsRecalcPre}
                    onRecalcularPre={handleRecalcularPre}
                    opciones={OPCIONES_ENVIO}
                    qtyPorOpcion={qtyPorOpcion}
                    selectedOpcion={selectedOpcion}
                    onSelectOpcion={setSelectedOpcion}
                    onQtySelChange={handleQtySelChange}
                  />
                )}
                {step === 3 && (
                  <StepRevision
                    scenario={scenario}
                    nombreSucursalPredefinida={nombreSucursal(SUCURSAL_PREDEFINIDA_ID)}
                    traspasosPre={traspasosPre}
                    qtyPre={qtyPre}
                    opciones={OPCIONES_ENVIO}
                    selectedOpcion={selectedOpcion}
                    qtyPorOpcion={qtyPorOpcion}
                  />
                )}
              </>
            )}
          </div>
        </div>

        <Footer
          showBack={step > 0}
          showSubtotal={step > 0}
          nextLabel={step === 3 ? 'Confirmar pedido' : 'Continuar'}
          nextDisabled={goNextBloqueado}
          nextDisabledReason={goNextBloqueado ? 'Debes recalcular los traspasos antes de continuar.' : undefined}
          onBack={goBack}
          onNext={goNext}
        />
      </div>
    </div>
  );
}
