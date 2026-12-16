import { useRef, type ReactNode } from 'react'
import { leverBounds, type LeverPositions, type leverModel, type pulleyModel } from './model'

function Arrow({ x, y, up = false }: { x: number; y: number; up?: boolean }) {
  return (
    <path
      className="ma-arrow"
      d="M0 -10V10m-4 -5 4 5 4 -5"
      transform={`translate(${x} ${y}) scale(1 ${up ? -1 : 1})`}
    />
  )
}

function Wheel({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <g>
      <circle className="ma-wheel" cx={x} cy={y} r={radius} />
      <circle cx={x} cy={y} r="4" fill="currentColor" />
    </g>
  )
}

export function PulleySchematic({ model }: { model: ReturnType<typeof pulleyModel> }) {
  const { fixedPulleys, movingPulleys, loadRise, effortTravel, maxEffortTravel } = model
  const radius = 14
  const fixedY = 69
  const movingY = 155 - 42 * loadRise
  const fixedCenter = 154
  const firstX = fixedCenter - (fixedPulleys - 1) * 2 * radius
  const loadX = fixedCenter - (movingPulleys ? 2 : 1) * radius
  const loadY = movingY + 40
  const freeX = firstX + (fixedPulleys - 1) * 4 * radius + radius
  const freeY = 130 + 57 * effortTravel / maxEffortTravel
  const fixedCenters = Array.from({ length: fixedPulleys }, (_, i) => firstX + i * 4 * radius)
  const movingCenters = movingPulleys ? fixedCenters.map(x => x - 2 * radius) : []
  const startX = movingPulleys ? movingCenters[0] - radius : loadX
  const segments = fixedCenters.map((_, i) => {
    const lowerWrap = movingPulleys ? `V${movingY}a${radius} ${radius} 0 0 0 ${2 * radius} 0` : ''
    return `${lowerWrap}V${fixedY}a${radius} ${radius} 0 0 1 ${2 * radius} 0${i === fixedPulleys - 1 ? `V${freeY}` : ''}`
  })
  const rope = `M${startX} ${movingPulleys ? 41 : loadY}${segments.join('')}`
  const supportingRope = movingPulleys
    ? movingCenters.map((x, i) => `M${x - radius} ${i === 0 ? 41 : fixedY}V${movingY}M${x + radius} ${fixedY}V${movingY}`).join('')
    : `M${loadX} ${fixedY}V${loadY}`

  return (
    <svg className="ma-svg" viewBox="0 0 340 264" role="img"
      aria-label={`Pulley schematic with ${model.supportingStrands} supporting strands. Pulling the free end down lifts the load.`}>
      <text x="170" y="24" textAnchor="middle">Fixed support</text>
      <path className="ma-structure" d="M25 41H315" />
      {fixedCenters.map(x => <path key={x} className="ma-structure" d={`M${x} 41V${fixedY}`} />)}
      {movingCenters.map(x => <path key={x} className="ma-structure" d={`M${x} ${movingY}v24H${loadX}`} />)}
      {movingPulleys > 0 && <path className="ma-structure" d={`M${loadX} ${movingY + 24}V${loadY}`} />}
      <path className="ma-rope" d={rope} />
      <path className="ma-supporting" d={supportingRope} />
      {fixedCenters.map(x => <Wheel key={x} x={x} y={fixedY} radius={radius} />)}
      {movingCenters.map(x => <Wheel key={x} x={x} y={movingY} radius={radius} />)}
      <rect className="ma-weight" x={loadX - 23} y={loadY} width="46" height="26" rx="3" />
      <text x={loadX} y={loadY + 44} textAnchor="middle">Load</text>
      <Arrow x={loadX - 34} y={loadY + 13} up />
      <Arrow x={freeX} y={freeY + 12} />
      <text x={freeX + 10} y={freeY + 13}>Free end</text>
      <text x={freeX + 10} y={freeY + 30}>Pull down</text>
    </svg>
  )
}

const unitsPerPercent = 2.6

type LeverProps = {
  model: ReturnType<typeof leverModel>
  onChange: (positions: LeverPositions) => void
}

export function LeverSchematic({ model, onChange }: LeverProps) {
  const drag = useRef<{ id: number; startX: number; value: number; scale: number } | null>(null)
  const { positions, angleDegrees, effortArm, loadArm } = model
  const { push, fulcrum, load } = positions
  const bounds = leverBounds(positions)
  const angle = angleDegrees * Math.PI / 180
  const pivot = 40 + unitsPerPercent * fulcrum
  const x = (p: number) => pivot + unitsPerPercent * (p - fulcrum) * Math.cos(angle)
  const y = (p: number) => 130 - unitsPerPercent * (p - fulcrum) * Math.sin(angle)

  function handle(id: keyof LeverPositions, label: string, shape: ReactNode) {
    const value = positions[id]
    const { min, max } = bounds[id]
    const below = id === 'fulcrum'

    function move(requested: number) {
      const next = Math.max(min, Math.min(max, Math.round(requested)))
      if (next !== value) onChange({ ...positions, [id]: next })
    }

    return (
      <g className="ma-control" transform={`translate(${x(value)} ${y(value)})`}
        tabIndex={0} role="slider" aria-label={label} aria-valuemin={min} aria-valuemax={max}
        aria-valuenow={value} aria-valuetext={`${value}% from left`}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          const target = event.currentTarget
          const matrix = target.ownerSVGElement?.getScreenCTM()
          if (!matrix) return
          target.setPointerCapture(event.pointerId)
          target.focus({ preventScroll: true })
          drag.current = { id: event.pointerId, startX: event.clientX, value, scale: matrix.a * unitsPerPercent }
        }}
        onPointerMove={event => {
          const start = drag.current
          if (start?.id !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return
          move(start.value + (event.clientX - start.startX) / start.scale)
        }}
        onLostPointerCapture={() => { drag.current = null }}
        onKeyDown={event => {
          const step = event.shiftKey ? 5 : 1
          switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowDown': move(value - step); break
            case 'ArrowRight':
            case 'ArrowUp': move(value + step); break
            case 'Home': move(min); break
            case 'End': move(max); break
            default: return
          }
          event.preventDefault()
        }}>
        {shape}
        <text y={below ? 53 : -41} textAnchor="middle">{label}</text>
        <g transform={`translate(0 ${below ? 25 : -26})`}>
          <rect className="ma-grip" x="-15" y="-9" width="30" height="18" rx="9" />
          <path d="M-9 0H9M-5 -4L-9 0L-5 4M5 -4L9 0L5 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </g>
        <rect x="-23" y={below ? -5 : -56} width="46" height="63" fill="transparent" />
      </g>
    )
  }

  return (
    <svg className="ma-svg" viewBox="0 0 340 264" role="group"
      aria-label="Adjust the lever by dragging or using the arrow keys">
      <path className="ma-guide" d="M40 130H300" />
      <path className="ma-structure ma-beam" d={`M${x(0)} ${y(0)}L${x(100)} ${y(100)}`} />
      {handle('push', 'Push down', <path d="M0 -17V-4M-5 -9L0 -4L5 -9" className="ma-arrow" />)}
      {handle('fulcrum', 'Fulcrum', <>
        <path className="ma-wheel" d="M0 0L-18 37H18Z" />
        <circle r="4" />
      </>)}
      {handle('load', 'Load', (
        <rect className="ma-weight" transform={`rotate(${-angleDegrees})`} x="-15" y="-20" width="30" height="17" />
      ))}
      <path className="ma-guide" d={`M${x(push)} 214v12m0 -6H${x(load)}m0 -6v12M${pivot} 214v12`} />
      <text className="ma-distance" x={pivot - Math.max(26, (pivot - x(push)) / 2)} y="242" textAnchor="middle">
        {effortArm.toFixed(2)} m
      </text>
      <text className="ma-distance" x={pivot + Math.max(26, (x(load) - pivot) / 2)} y="242" textAnchor="middle">
        {loadArm.toFixed(2)} m
      </text>
    </svg>
  )
}
