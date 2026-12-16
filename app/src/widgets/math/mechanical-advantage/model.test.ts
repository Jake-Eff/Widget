import { describe, expect, it } from 'vitest'
import { leverBounds, leverModel, pulleyModel } from './model'

describe('pulleyModel', () => {
  it.each([
    { stages: 0, fixed: 1, ratio: 1, effort: 100, seconds: 2 },
    { stages: 1, fixed: 1, ratio: 2, effort: 50, seconds: 4 },
    { stages: 2, fixed: 2, ratio: 4, effort: 25, seconds: 8 },
    { stages: 3, fixed: 3, ratio: 6, effort: 100 / 6, seconds: 12 },
  ] as const)('models $stages moving stages through a 1 m lift', ({ stages, fixed, ratio, effort, seconds }) => {
    const rest = pulleyModel(stages, 100, -1)
    expect(rest).toMatchObject({
      fixedPulleys: fixed,
      movingPulleys: stages,
      supportingStrands: ratio,
      mechanicalAdvantage: ratio,
      requiredEffort: effort,
      maxEffortTravel: ratio,
      effortTravel: 0,
      loadRise: 0,
      activeTime: 0,
      complete: false,
    })

    const partial = pulleyModel(stages, 100, ratio / 4)
    expect(partial.loadRise).toBe(0.25)
    expect(partial.activeTime).toBe(seconds / 4)
    expect(partial.inputWork).toBeCloseTo(25)
    expect(partial.outputWork).toBeCloseTo(partial.inputWork)
    expect(partial.complete).toBe(false)

    const end = pulleyModel(stages, 100, ratio + 1)
    expect(end.effortTravel).toBe(ratio)
    expect(end.loadRise).toBe(1)
    expect(end.activeTime).toBe(seconds)
    expect(end.inputWork).toBeCloseTo(100)
    expect(end.outputWork).toBe(100)
    expect(end.complete).toBe(true)
  })
})

describe('leverModel', () => {
  it.each([
    { fulcrum: 25, effortArm: 0.5, loadArm: 1.5, ratio: 1 / 3, effort: 300 },
    { fulcrum: 75, effortArm: 1.5, loadArm: 0.5, ratio: 3, effort: 100 / 3 },
  ])('models both arms and work at $fulcrum% fulcrum position', ({ fulcrum, effortArm, loadArm, ratio, effort }) => {
    const rest = leverModel(2, { push: 0, fulcrum, load: 100 }, 100, -1)
    expect(rest).toMatchObject({
      effortArm, loadArm, mechanicalAdvantage: ratio,
      angleDegrees: 0, effortTravel: 0, activeTime: 0, loadRise: 0, complete: false,
    })
    expect(rest.requiredEffort).toBeCloseTo(effort)

    const travelAtTenDegrees = effortArm * Math.sin(Math.PI / 18)
    const partial = leverModel(2, { push: 0, fulcrum, load: 100 }, 100, travelAtTenDegrees)
    expect(partial.angleDegrees).toBeCloseTo(10)
    expect(partial.loadRise).toBeCloseTo(loadArm * Math.sin(Math.PI / 18))
    expect(partial.activeTime).toBeCloseTo(travelAtTenDegrees / 0.5)
    expect(partial.inputWork).toBeCloseTo(effort * travelAtTenDegrees)
    expect(partial.outputWork).toBeCloseTo(partial.inputWork)
    expect(partial.complete).toBe(false)

    const end = leverModel(2, { push: 0, fulcrum, load: 100 }, 100, 10)
    expect(end.effortTravel).toBeCloseTo(effortArm * Math.sin(Math.PI / 9))
    expect(end.effortTravel).toBe(end.maxEffortTravel)
    expect(end.angleDegrees).toBe(20)
    expect(end.loadRise).toBeCloseTo(loadArm * Math.sin(Math.PI / 9))
    expect(end.activeTime).toBeCloseTo(end.maxEffortTravel / 0.5)
    expect(end.outputWork).toBeCloseTo(end.inputWork)
    expect(end.complete).toBe(true)
  })

  it('scales travel, rise, and time with length at a fixed fulcrum percentage', () => {
    const short = leverModel(1, { push: 0, fulcrum: 60, load: 100 }, 200, 10)
    const long = leverModel(4, { push: 0, fulcrum: 60, load: 100 }, 200, 10)

    expect(long.mechanicalAdvantage).toBeCloseTo(1.5)
    expect(long.mechanicalAdvantage).toBeCloseTo(short.mechanicalAdvantage)
    expect(long.requiredEffort).toBeCloseTo(short.requiredEffort)
    expect(long.effortArm).toBeCloseTo(4 * short.effortArm)
    expect(long.loadArm).toBeCloseTo(4 * short.loadArm)
    expect(long.maxEffortTravel).toBeCloseTo(4 * short.maxEffortTravel)
    expect(long.loadRise).toBeCloseTo(4 * short.loadRise)
    expect(long.activeTime).toBeCloseTo(4 * short.activeTime)
  })
})

describe('movable lever points', () => {
  it('uses the distance to each contact point even when both are inside the beam', () => {
    const lift = leverModel(2, { push: 5, fulcrum: 65, load: 95 }, 100, 0.2)
    expect(lift.effortArm).toBeCloseTo(1.2)
    expect(lift.loadArm).toBeCloseTo(0.6)
    expect(lift.requiredEffort).toBe(50)
    expect(lift.loadRise).toBeCloseTo(0.1)
    expect(lift.inputWork).toBeCloseTo(lift.outputWork)
  })

  it('keeps the pivot between the push point and load at minimum spacing', () => {
    const positions = { push: 30, fulcrum: 42, load: 54 }
    expect(leverBounds(positions)).toEqual({
      push: { min: 0, max: 30 },
      fulcrum: { min: 42, max: 42 },
      load: { min: 54, max: 100 },
    })
    expect(leverModel(2, positions, 100, 10).mechanicalAdvantage).toBe(1)
  })
})
