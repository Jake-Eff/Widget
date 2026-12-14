import { useState } from 'react'
import { MetricsDisplay, WidgetShell } from '../../../components/widget'
import { leverModel, pulleyModel, type PulleyStages } from './model'
import { LeverSchematic, PulleySchematic } from './Schematics'
import { useHoldLift } from './useHoldLift'
import './style.css'

const defaults = { load: 100, stages: 0 as PulleyStages, length: 2, fulcrum: 75 }
const stageOptions: PulleyStages[] = [0, 1, 2, 3]

function RangeField({
  label, value, unit, min, max, step = 1, onChange,
}: {
  label: string
  value: number
  unit: string
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  const display = `${value}${unit}`
  return (
    <label className="ma-field">
      <span className="ma-pair"><span>{label}</span><strong aria-hidden="true">{display}</strong></span>
      <input className="range" type="range" min={min} max={max} step={step} value={value}
        aria-valuetext={display} onChange={event => onChange(event.currentTarget.valueAsNumber)} />
    </label>
  )
}

export default function MechanicalAdvantage() {
  const [mode, setMode] = useState<'pulleys' | 'levers'>('pulleys')
  const [setup, setSetup] = useState(defaults)
  const { load, stages, length, fulcrum } = setup
  const pulleys = mode === 'pulleys'
  const limit = pulleys ? pulleyModel(stages, load, 0).maxEffortTravel : leverModel(length, fulcrum, load, 0).maxEffortTravel
  const lift = useHoldLift(limit)
  const pulley = pulleyModel(stages, load, lift.travel)
  const lever = leverModel(length, fulcrum, load, lift.travel)
  const machine = pulleys ? pulley : lever
  const advantage = machine.mechanicalAdvantage.toLocaleString('en-US', { maximumFractionDigits: 2 })
  const rise = `${machine.loadRise.toFixed(2)} m`

  function selectMode(nextMode: typeof mode) {
    if (mode === nextMode) return
    lift.reset()
    setMode(nextMode)
  }

  function changeSetup(changes: Partial<typeof defaults>) {
    lift.reset()
    setSetup(current => ({ ...current, ...changes }))
  }

  function resetAll() {
    lift.reset()
    setMode('pulleys')
    setSetup(defaults)
  }

  return (
    <main className="page">
      <div className="container container--wide">
        <h1 className="h1">Mechanical Advantage</h1>
        <p className="muted">Hold the lift button and watch how far the load rises.</p>
        <WidgetShell className="ma-workspace"
          controls={
            <section className="panel ma-stack">
              <h2 className="h5 eyebrow">Setup</h2>
              <div className="ma-actions" role="group" aria-label="Machine">
                <button className={pulleys ? 'btn' : 'btn btn--outline'} aria-pressed={pulleys}
                  onClick={() => selectMode('pulleys')}>Pulleys</button>
                <button className={pulleys ? 'btn btn--outline' : 'btn'} aria-pressed={!pulleys}
                  onClick={() => selectMode('levers')}>Levers</button>
              </div>
              <RangeField label="Load weight" value={load} unit=" N" min={10} max={200} step={10}
                onChange={value => changeSetup({ load: value })} />
              {pulleys ? (
                <>
                  <p className="ma-pair">Moving pulleys <strong>{stages}</strong></p>
                  <button className="btn btn--outline" disabled={stages === 3}
                    onClick={() => changeSetup({ stages: stageOptions[stages + 1] })}>Add pulley stage</button>
                  <button className="btn btn--outline" disabled={stages === 0}
                    onClick={() => changeSetup({ stages: stageOptions[stages - 1] })}>Remove pulley stage</button>
                </>
              ) : (
                <>
                  <RangeField label="Beam length" value={length} unit=" m" min={1} max={4} step={0.1}
                    onChange={value => changeSetup({ length: value })} />
                  <RangeField label="Fulcrum from effort end" value={fulcrum} unit="%" min={25} max={75}
                    onChange={value => changeSetup({ fulcrum: value })} />
                  <p className="ma-pair">Effort arm <strong>{lever.effortArm.toFixed(3)} m</strong></p>
                  <p className="ma-pair">Load arm <strong>{lever.loadArm.toFixed(3)} m</strong></p>
                </>
              )}
              <button className="btn btn--outline" onClick={resetAll}>Reset all</button>
            </section>
          }
          info={
            <section className="panel ma-stack">
              <h2 className="h5 eyebrow">Measurements</h2>
              <MetricsDisplay className="ma-metrics" metrics={[
                { label: 'Mechanical advantage', value: `${advantage}×` },
                { label: 'Required effort', value: `${machine.requiredEffort.toFixed(2)} N` },
                { label: 'Effort travel', value: `${machine.effortTravel.toFixed(2)} m` },
                { label: 'Load rise', value: rise },
                { label: 'Active time', value: `${machine.activeTime.toFixed(2)} s` },
                { label: 'Input work', value: `${machine.inputWork.toFixed(2)} J` },
                { label: 'Output work', value: `${machine.outputWork.toFixed(2)} J` },
              ]} />
              <details>
                <summary>How is mechanical advantage calculated?</summary>
                {pulleys ? (
                  <p>{pulley.supportingStrands} supporting {pulley.supportingStrands === 1 ? 'strand' : 'strands'} → {advantage}×</p>
                ) : (
                  <>
                    <p>Effort arm ÷ load arm</p>
                    <p>{lever.effortArm.toFixed(3)} m ÷ {lever.loadArm.toFixed(3)} m ≈ {advantage}×</p>
                    <p>Changing beam length scales both arms together. Moving the fulcrum changes their ratio.</p>
                  </>
                )}
              </details>
            </section>
          }
        >
          <section className="panel ma-stack" aria-label="Machine and lift controls">
            <div className="ma-drawing">
              {pulleys ? <PulleySchematic model={pulley} /> : <LeverSchematic model={lever} />}
              <div className="ma-legend">
                {pulleys ? <><span className="ma-strand-key" /> Supporting rope</> : `Beam angle ${lever.angleDegrees.toFixed(1)}°`}
              </div>
            </div>
            <div className="ma-actions">
              <button className="btn ma-hold" aria-disabled={machine.complete} {...lift.holdProps}>
                {pulleys ? 'Hold to pull' : 'Hold to push'}
              </button>
              <button className="btn btn--outline" onClick={lift.reset}>Reset motion</button>
            </div>
            <label className="ma-field">
              <span className="ma-pair"><span>Lift progress</span><strong>{rise} rise</strong></span>
              <progress value={machine.effortTravel} max={machine.maxEffortTravel} />
            </label>
            <p role="status" className="ma-status">{machine.complete ? 'Lift complete' : ''}</p>
          </section>
        </WidgetShell>
      </div>
    </main>
  )
}
