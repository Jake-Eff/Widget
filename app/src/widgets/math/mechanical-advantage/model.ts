export const EFFORT_SPEED = 0.5
export const PULLEY_LIFT_HEIGHT = 1
export const LEVER_MAX_ANGLE_DEGREES = 20

export type PulleyStages = 0 | 1 | 2 | 3

const leverMaxAngleRadians = LEVER_MAX_ANGLE_DEGREES * Math.PI / 180

// The setup controls supply valid configurations. Clamp travel so a frame
// that crosses the endpoint still reports the exact completion time.
function liftReadouts(
  loadWeight: number,
  mechanicalAdvantage: number,
  requestedTravel: number,
  maxEffortTravel: number,
) {
  const effortTravel = Math.min(Math.max(0, requestedTravel), maxEffortTravel)
  const requiredEffort = loadWeight / mechanicalAdvantage
  // Both machines have a constant ratio of vertical effort travel to load rise.
  const loadRise = effortTravel / mechanicalAdvantage

  return {
    mechanicalAdvantage,
    requiredEffort,
    effortTravel,
    maxEffortTravel,
    loadRise,
    activeTime: effortTravel / EFFORT_SPEED,
    inputWork: requiredEffort * effortTravel,
    outputWork: loadWeight * loadRise,
    complete: effortTravel === maxEffortTravel,
  }
}

export function pulleyModel(stages: PulleyStages, loadWeight: number, effortTravel: number) {
  const supportingStrands = stages === 0 ? 1 : 2 * stages

  return {
    fixedPulleys: Math.max(1, stages),
    movingPulleys: stages,
    supportingStrands,
    ...liftReadouts(loadWeight, supportingStrands, effortTravel, supportingStrands * PULLEY_LIFT_HEIGHT),
  }
}

// All three positions are percentages measured from the left end of the beam.
export type LeverPositions = { push: number; fulcrum: number; load: number }

export function leverBounds({ push, fulcrum, load }: LeverPositions) {
  // Leave space for each grip and keep both arms nonzero.
  const gap = 12
  return {
    push: { min: 0, max: fulcrum - gap },
    fulcrum: { min: push + gap, max: load - gap },
    load: { min: fulcrum + gap, max: 100 },
  }
}

export function leverModel(
  beamLength: number,
  positions: LeverPositions,
  loadWeight: number,
  effortTravel: number,
) {
  const effortPercent = positions.fulcrum - positions.push
  const loadPercent = positions.load - positions.fulcrum
  const effortArm = beamLength * (effortPercent / 100)
  const loadArm = beamLength * (loadPercent / 100)
  // The beam length cancels from the arm ratio.
  const mechanicalAdvantage = effortPercent / loadPercent
  const maxEffortTravel = effortArm * Math.sin(leverMaxAngleRadians)
  const lift = liftReadouts(loadWeight, mechanicalAdvantage, effortTravel, maxEffortTravel)
  const angleDegrees = lift.complete
    ? LEVER_MAX_ANGLE_DEGREES
    : Math.asin(lift.effortTravel / effortArm) * 180 / Math.PI

  return { ...lift, positions, effortArm, loadArm, angleDegrees }
}
