import type { leverModel, pulleyModel } from './model'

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
  const firstX = 154 - (fixedPulleys - 1) * 2 * radius
  const loadX = movingPulleys ? firstX + (movingPulleys - 1) * 2 * radius - radius : firstX - radius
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
      {fixedCenters.map(x => <Wheel key={x} x={x} y={fixedY} radius={radius} />)}
      {movingCenters.map(x => <Wheel key={x} x={x} y={movingY} radius={radius} />)}
      <path className="ma-rope" d={rope} />
      <path className="ma-supporting" d={supportingRope} />
      <rect className="ma-weight" x={loadX - 23} y={loadY} width="46" height="26" rx="3" />
      <text x={loadX} y={loadY + 44} textAnchor="middle">Load</text>
      <Arrow x={loadX - 34} y={loadY + 13} up />
      <Arrow x={freeX} y={freeY + 12} />
      <text x={freeX + 10} y={freeY + 13}>Free end</text>
      <text x={freeX + 10} y={freeY + 30}>Pull down</text>
    </svg>
  )
}

export function LeverSchematic({ model }: { model: ReturnType<typeof leverModel> }) {
  const { effortArm, loadArm, angleDegrees } = model
  const left = 43
  const width = 254
  const right = left + width
  const y = 130
  const pivot = left + width * effortArm / (effortArm + loadArm)
  const angle = angleDegrees * Math.PI / 180
  const effortX = pivot + (left - pivot) * Math.cos(angle)
  const effortY = y + (pivot - left) * Math.sin(angle)
  const loadX = pivot + (right - pivot) * Math.cos(angle)
  const loadY = y - (right - pivot) * Math.sin(angle)

  return (
    <svg className="ma-svg" viewBox="0 0 340 264" role="img"
      aria-label="Lever schematic. The beam rotates around a fixed fulcrum when the effort end moves down and the load rises.">
      <path className="ma-guide" d={`M${left} ${y}H${right}`} />
      <path className="ma-wheel" d={`M${pivot} ${y}l-16 36h32z`} />
      <path className="ma-structure ma-beam" d={`M${effortX} ${effortY}L${loadX} ${loadY}`} />
      <circle className="ma-weight" cx={pivot} cy={y} r="4" />
      <rect className="ma-weight" x={loadX - 16} y={loadY - 24} width="32" height="20" rx="3" />
      <Arrow x={effortX} y={effortY - 15} />
      <Arrow x={loadX} y={loadY + 15} />
      <text x={effortX} y={effortY - 31} textAnchor="middle">Push down</text>
      <text x={loadX} y={loadY - 31} textAnchor="middle">Load</text>
      <text x={pivot} y="186" textAnchor="middle">Fulcrum</text>
      <path className="ma-guide" d={`M${left} 203v14m0 -7H${right}m0 -7v14M${pivot} 203v14`} />
      <text x={(left + pivot) / 2} y="235" textAnchor="middle">Effort arm</text>
      <text x={(pivot + right) / 2} y="235" textAnchor="middle">Load arm</text>
    </svg>
  )
}
