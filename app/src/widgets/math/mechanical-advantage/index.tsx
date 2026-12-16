import { useState } from 'react'
import { challenges, checkChallenge, type MachineMode } from './challenges'
import { MetricsDisplay, WidgetShell } from '../../../components/widget'
import { leverModel, pulleyModel, type PulleyStages } from './model'
import { LeverSchematic, PulleySchematic } from './Schematics'
import { useHoldLift } from './useHoldLift'
import './style.css'

const defaults = { load: 100, stages: 2 as PulleyStages, length: 2, positions: { push: 5, fulcrum: 65, load: 95 } }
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
  const [mode, setMode] = useState<MachineMode>('levers')
  const [activeChallenge, setActiveChallenge] = useState<MachineMode | null>(null)
  const [feedback, setFeedback] = useState('')
  const [setup, setSetup] = useState(defaults)
  const { load, stages, length, positions } = setup
  const pulleys = mode === 'pulleys'
  const limit = pulleys ? pulleyModel(stages, load, 0).maxEffortTravel : leverModel(length, positions, load, 0).maxEffortTravel
  const lift = useHoldLift(limit)
  const pulley = pulleyModel(stages, load, lift.travel)
  const lever = leverModel(length, positions, load, lift.travel)
  const machine = pulleys ? pulley : lever
  const advantage = machine.mechanicalAdvantage.toLocaleString('en-US', { maximumFractionDigits: 2 })
  const rise = `${machine.loadRise.toFixed(2)} m`

  function resetMotion() {
    lift.reset()
    setFeedback('')
  }

  function selectMode(nextMode: MachineMode) {
    if (mode === nextMode) return
    resetMotion()
    setActiveChallenge(null)
    setMode(nextMode)
  }

  function startChallenge(nextMode: MachineMode) {
    resetMotion()
    setMode(nextMode)
    setActiveChallenge(nextMode)
  }

  function changeSetup(changes: Partial<typeof defaults>) {
    resetMotion()
    setSetup(current => ({ ...current, ...changes }))
  }

  function resetAll() {
    resetMotion()
    setActiveChallenge(null)
    setSetup(current => pulleys
      ? { ...current, load: defaults.load, stages: defaults.stages }
      : { ...current, load: defaults.load, length: defaults.length, positions: defaults.positions })
  }

  return (
    <main className="page">
      <div className="container container--wide ma-container">
        <h1 className="h1">Mechanical Advantage</h1>
        <p>{pulleys
          ? 'Choose the number of moving pulleys, then hold to pull.'
          : 'Drag the push point, fulcrum or load along the beam. Hold to push and release to pause.'}</p>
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
                  <div>Moving pulleys</div>
                  <div className="ma-stages" role="group" aria-label="Moving pulleys">
                    {stageOptions.map(stage => (
                      <button key={stage} className={stages === stage ? 'btn' : 'btn btn--outline'}
                        aria-pressed={stages === stage} onClick={() => changeSetup({ stages: stage })}>
                        {stage}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <RangeField label="Beam length" value={length} unit=" m" min={1} max={4} step={0.1}
                    onChange={value => changeSetup({ length: value })} />
                  <p className="ma-pair">Fulcrum from left <strong>{positions.fulcrum}%</strong></p>
                  <p className="ma-pair">Effort arm <strong>{lever.effortArm.toFixed(3)} m</strong></p>
                  <p className="ma-pair">Load arm <strong>{lever.loadArm.toFixed(3)} m</strong></p>
                </>
              )}
              <button className="btn btn--outline" onClick={resetAll}>Reset all</button>
            </section>
          }
          info={<>
            <section className="panel ma-stack">
              <h2 className="h5 eyebrow">Measurements</h2>
              <MetricsDisplay className="ma-metrics" metrics={[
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
                    <p>Changing beam length scales both arms together. Drag any of the three points to change the ratio.</p>
                  </>
                )}
              </details>
            </section>
            <section className="panel ma-stack" aria-labelledby="ma-challenges">
              <h2 className="h5 eyebrow" id="ma-challenges">Challenges</h2>
              <button className={activeChallenge === 'pulleys' ? 'btn' : 'btn btn--outline'}
                aria-pressed={activeChallenge === 'pulleys'} onClick={() => startChallenge('pulleys')}>
                {challenges.pulleys.title}
              </button>
              <button className={activeChallenge === 'levers' ? 'btn' : 'btn btn--outline'}
                aria-pressed={activeChallenge === 'levers'} onClick={() => startChallenge('levers')}>
                {challenges.levers.title}
              </button>
              {activeChallenge && (
                <>
                  <p>{challenges[activeChallenge].prompt}</p>
                  <div className="ma-actions">
                    <button className="btn" onClick={() => setFeedback(checkChallenge(
                      activeChallenge === 'pulleys' ? { mode: 'pulleys', model: pulley } : { mode: 'levers', model: lever },
                    ))}>Check my run</button>
                    <button className="btn btn--outline" onClick={() => {
                      setActiveChallenge(null)
                      setFeedback('')
                    }}>Back to exploration</button>
                  </div>
                </>
              )}
              <div role="status">
                {feedback && <p><strong>Last check</strong><br />{feedback}</p>}
              </div>
            </section>
          </>}
        >
          <section className="panel ma-stack" aria-label="Machine and lift controls">
            <MetricsDisplay className="ma-key" metrics={[
              { label: 'Load', value: `${load} N` },
              { label: 'Effort', value: `${Number(machine.requiredEffort.toFixed(2))} N` },
              { label: 'Advantage', value: `${advantage}×` },
            ]} />
            <div className="ma-drawing">
              {pulleys ? <PulleySchematic model={pulley} /> : <LeverSchematic model={lever} onChange={positions => changeSetup({ positions })} />}
              <div className="ma-legend">
                {pulleys ? (
                  <>
                    <span className="ma-strand-key" />
                    Supporting rope · {pulley.supportingStrands} {pulley.supportingStrands === 1 ? 'strand' : 'strands'}
                  </>
                ) : `Beam angle ${lever.angleDegrees.toFixed(1)}°`}
              </div>
            </div>
            <div className="ma-actions">
              <button className={lift.holding ? 'btn ma-hold ma-hold--active' : 'btn ma-hold'}
                aria-disabled={machine.complete} {...lift.holdProps}>
                {pulleys ? 'Hold to pull' : 'Hold to push'}
              </button>
              <button className="btn btn--outline" onClick={resetMotion}>Reset motion</button>
            </div>
            <label className="ma-field">
              <span className="ma-pair"><span>Lift progress</span><strong>{rise} rise</strong></span>
              <progress value={machine.effortTravel} max={machine.maxEffortTravel} />
            </label>
            <p role="status" className="ma-status">
              {machine.complete ? 'Lift complete' : lift.holding ? 'Lifting…' : lift.travel ? 'Paused' : ''}
            </p>
          </section>
        </WidgetShell>
      </div>
    </main>
  )
}
