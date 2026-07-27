import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Stepper from './components/Stepper';
import Footer from './components/Footer';
import StepCarrito from './components/steps/StepCarrito';
import StepPago from './components/steps/StepPago';
import StepRevision from './components/steps/StepRevision';
import StepEnvio, { type Escenario, type TabEnvio } from './components/envio/StepEnvio';
import { OPCION_4_ID, OPCION_CONSOLIDACION_ID } from './components/envio/OpcionesCard';
import {
  PRODUCTOS,
  SUCURSALES,
  SUCURSAL_PREDEFINIDA_ID,
  STOCK_POR_SUCURSAL,
  QTY_PRE_INICIAL,
  QTY_SEL_BASE,
  QTY_CONSOLIDACION_INICIAL,
  OPCIONES_ENVIO,
  nombreSucursal,
} from './data/mock';
import {
  calcularFaltante,
  calcularTraspasos,
  calcularOpcionConTraspasos,
  calcularConsolidacionForanea,
  type ResultadoTraspaso,
  type ResultadoOpcionConTraspasos,
  type ResultadoConsolidacionForanea,
} from './lib/traspasos';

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

function opcion4Inicial(): ResultadoOpcionConTraspasos {
  return calcularOpcionConTraspasos(QTY_SEL_BASE, SUCURSALES, STOCK_POR_SUCURSAL);
}

function consolidacionInicial(): ResultadoConsolidacionForanea {
  return calcularConsolidacionForanea(QTY_CONSOLIDACION_INICIAL, SUCURSALES, STOCK_POR_SUCURSAL);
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

  const [qtyOpcion4, setQtyOpcion4] = useState<Record<string, number>>(QTY_SEL_BASE);
  const [opcion4Resultado, setOpcion4Resultado] = useState<ResultadoOpcionConTraspasos>(opcion4Inicial);
  const [needsRecalcOpcion4, setNeedsRecalcOpcion4] = useState(false);

  const [qtyConsolidacion, setQtyConsolidacion] = useState<Record<string, number>>(QTY_CONSOLIDACION_INICIAL);
  const [consolidacionResultado, setConsolidacionResultado] =
    useState<ResultadoConsolidacionForanea>(consolidacionInicial);
  const [needsRecalcConsolidacion, setNeedsRecalcConsolidacion] = useState(false);

  function handleQtyPreChange(sku: string, qty: number) {
    setQtyPre((prev) => ({ ...prev, [sku]: qty }));
    // Cualquier edición (para arriba o para abajo) puede volver innecesario o
    // insuficiente el traspaso ya calculado, así que siempre exige recalcular.
    setNeedsRecalcPre(true);
  }

  function handleRecalcularPre() {
    const faltante = calcularFaltante(qtyPre, stockPredefinida);
    setTraspasosPre(calcularTraspasos(faltante, SUCURSALES, STOCK_POR_SUCURSAL, [SUCURSAL_PREDEFINIDA_ID]));
    setNeedsRecalcPre(false);
  }

  function handleQtySelChange(opcionId: string, sku: string, qty: number) {
    setQtyPorOpcion((prev) => ({ ...prev, [opcionId]: { ...prev[opcionId], [sku]: qty } }));
  }

  function handleQtyOpcion4Change(sku: string, qty: number) {
    setQtyOpcion4((prev) => ({ ...prev, [sku]: qty }));
    // Mismo criterio que la predefinida: cualquier edición exige recalcular.
    setNeedsRecalcOpcion4(true);
  }

  function handleRecalcularOpcion4() {
    const resultado = calcularOpcionConTraspasos(qtyOpcion4, SUCURSALES, STOCK_POR_SUCURSAL);
    setOpcion4Resultado(resultado);
    setNeedsRecalcOpcion4(false);
    // Si al recalcular deja de ser viable, no se puede dejar seleccionada una opción oculta.
    if (!resultado.viable && selectedOpcion === OPCION_4_ID) setSelectedOpcion(OPCIONES_ENVIO[0].id);
  }

  function handleQtyConsolidacionChange(sku: string, qty: number) {
    setQtyConsolidacion((prev) => ({ ...prev, [sku]: qty }));
    setNeedsRecalcConsolidacion(true);
  }

  function handleRecalcularConsolidacion() {
    const resultado = calcularConsolidacionForanea(qtyConsolidacion, SUCURSALES, STOCK_POR_SUCURSAL);
    setConsolidacionResultado(resultado);
    setNeedsRecalcConsolidacion(false);
    if (!resultado.viable && selectedOpcion === OPCION_CONSOLIDACION_ID) setSelectedOpcion(OPCIONES_ENVIO[0].id);
  }

  function handleScenarioChange(nuevo: Escenario) {
    setScenario(nuevo);
    // Opción 4 y Consolidación Foránea son específicas de su escenario; al
    // cambiar de escenario no se puede dejar seleccionada una que no aplica ahí.
    setSelectedOpcion(OPCIONES_ENVIO[0].id);
  }

  const opcion4Bloqueada =
    step === 2 && tab === 'domicilio' && scenario === 'seleccion' && selectedOpcion === OPCION_4_ID && needsRecalcOpcion4;
  const consolidacionBloqueada =
    step === 2 &&
    tab === 'domicilio' &&
    scenario === 'consolidacionForanea' &&
    selectedOpcion === OPCION_CONSOLIDACION_ID &&
    needsRecalcConsolidacion;
  const goNextBloqueado =
    (step === 2 && tab === 'domicilio' && scenario === 'predefinida' && needsRecalcPre) ||
    opcion4Bloqueada ||
    consolidacionBloqueada;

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
                    onScenarioChange={handleScenarioChange}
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
                    opcion4Resultado={opcion4Resultado}
                    qtyOpcion4={qtyOpcion4}
                    onQtyOpcion4Change={handleQtyOpcion4Change}
                    needsRecalcOpcion4={needsRecalcOpcion4}
                    onRecalcularOpcion4={handleRecalcularOpcion4}
                    consolidacionResultado={consolidacionResultado}
                    qtyConsolidacion={qtyConsolidacion}
                    onQtyConsolidacionChange={handleQtyConsolidacionChange}
                    needsRecalcConsolidacion={needsRecalcConsolidacion}
                    onRecalcularConsolidacion={handleRecalcularConsolidacion}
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
                    opcion4Resultado={opcion4Resultado}
                    consolidacionResultado={consolidacionResultado}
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
