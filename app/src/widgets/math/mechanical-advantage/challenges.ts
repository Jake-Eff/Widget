import { LEVER_MAX_ANGLE_DEGREES, PULLEY_LIFT_HEIGHT, type leverModel, type pulleyModel } from './model'

export const challenges = {
  pulleys: {
    title: 'Halve the pulling force',
    prompt: 'Lift the load 1 m using half the effort it would take with one fixed pulley.',
  },
  levers: {
    title: 'Triple the lever’s force',
    prompt: 'Set up the lever for 3× mechanical advantage and complete the 20° lift.',
  },
}

export type MachineMode = keyof typeof challenges

type ChallengeRun =
  | { mode: 'pulleys'; model: ReturnType<typeof pulleyModel> }
  | { mode: 'levers'; model: ReturnType<typeof leverModel> }

function remainingText(value: number, unit: string) {
  return value < 0.01 ? `less than 0.01${unit}` : `${value.toFixed(2)}${unit}`
}

export function checkChallenge(run: ChallengeRun): string {
  const { model } = run

  if (run.mode === 'pulleys') {
    if (model.mechanicalAdvantage !== 2) {
      return 'Count the rope strands supporting the load. How many give you 2× mechanical advantage?'
    }
    if (!model.complete) {
      return `The load has ${remainingText(PULLEY_LIFT_HEIGHT - model.loadRise, ' m')} left to rise.`
    }
  } else {
    if (model.mechanicalAdvantage !== 3) {
      return 'Compare the arm lengths. Can you make the effort arm three times as long as the load arm?'
    }
    if (!model.complete) {
      return `The beam has ${remainingText(LEVER_MAX_ANGLE_DEGREES - run.model.angleDegrees, '°')} left to rotate.`
    }
  }

  const action = run.mode === 'pulleys' ? 'pulled' : 'pushed'
  return `Challenge complete! You ${action} ${model.effortTravel.toFixed(2)} m with ${model.requiredEffort.toFixed(2)} N of effort.`
}
