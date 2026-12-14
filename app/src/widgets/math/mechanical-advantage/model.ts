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

export function leverModel(
  beamLength: number,
  fulcrumPercent: number,
  loadWeight: number,
  effortTravel: number,
) {
  const loadPercent = 100 - fulcrumPercent
  const effortArm = beamLength * (fulcrumPercent / 100)
  const loadArm = beamLength * (loadPercent / 100)
  // The beam length cancels from the arm ratio.
  const mechanicalAdvantage = fulcrumPercent / loadPercent
  const maxEffortTravel = effortArm * Math.sin(leverMaxAngleRadians)
  const lift = liftReadouts(loadWeight, mechanicalAdvantage, effortTravel, maxEffortTravel)
  const angleDegrees = lift.complete
    ? LEVER_MAX_ANGLE_DEGREES
    : Math.asin(lift.effortTravel / effortArm) * 180 / Math.PI

  return { ...lift, effortArm, loadArm, angleDegrees }
}
