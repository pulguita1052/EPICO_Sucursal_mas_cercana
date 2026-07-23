import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Stepper from './components/Stepper';
import Footer from './components/Footer';
import StepCarrito from './components/steps/StepCarrito';
import StepPago from './components/steps/StepPago';
import StepRevision from './components/steps/StepRevision';
import StepEnvio, { type Escenario, type TabEnvio } from './components/envio/StepEnvio';
import { OPCION_4_ID } from './components/envio/OpcionesCard';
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
import {
  calcularFaltante,
  calcularTraspasos,
  calcularOpcionConTraspasos,
  type ResultadoTraspaso,
  type ResultadoOpcionConTraspasos,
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

  function handleQtyOpcion4Change(sku: string, qty: number) {
    const nuevo = { ...qtyOpcion4, [sku]: qty };
    setQtyOpcion4(nuevo);
    const stockBase = STOCK_POR_SUCURSAL[opcion4Resultado.baseId] ?? {};
    const asignado = asignadoPorSku(opcion4Resultado.traspasos);
    const cubierto = (stockBase[sku] ?? 0) + (asignado[sku] ?? 0);
    if (qty > cubierto) setNeedsRecalcOpcion4(true);
  }

  function handleRecalcularOpcion4() {
    const resultado = calcularOpcionConTraspasos(qtyOpcion4, SUCURSALES, STOCK_POR_SUCURSAL);
    setOpcion4Resultado(resultado);
    setNeedsRecalcOpcion4(false);
    // Si al recalcular deja de ser viable, no se puede dejar seleccionada una opción oculta.
    if (!resultado.viable && selectedOpcion === OPCION_4_ID) setSelectedOpcion(OPCIONES_ENVIO[0].id);
  }

  const opcion4Bloqueada =
    step === 2 && tab === 'domicilio' && scenario === 'seleccion' && selectedOpcion === OPCION_4_ID && needsRecalcOpcion4;
  const goNextBloqueado = (step === 2 && tab === 'domicilio' && scenario === 'predefinida' && needsRecalcPre) || opcion4Bloqueada;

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
                    opcion4Resultado={opcion4Resultado}
                    qtyOpcion4={qtyOpcion4}
                    onQtyOpcion4Change={handleQtyOpcion4Change}
                    needsRecalcOpcion4={needsRecalcOpcion4}
                    onRecalcularOpcion4={handleRecalcularOpcion4}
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
