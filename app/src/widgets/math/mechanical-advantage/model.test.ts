import { describe, expect, it } from 'vitest'
import { leverModel, pulleyModel } from './model'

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
    const rest = leverModel(2, fulcrum, 100, -1)
    expect(rest).toMatchObject({
      effortArm, loadArm, mechanicalAdvantage: ratio,
      angleDegrees: 0, effortTravel: 0, activeTime: 0, loadRise: 0, complete: false,
    })
    expect(rest.requiredEffort).toBeCloseTo(effort)

    const travelAtTenDegrees = effortArm * Math.sin(Math.PI / 18)
    const partial = leverModel(2, fulcrum, 100, travelAtTenDegrees)
    expect(partial.angleDegrees).toBeCloseTo(10)
    expect(partial.loadRise).toBeCloseTo(loadArm * Math.sin(Math.PI / 18))
    expect(partial.activeTime).toBeCloseTo(travelAtTenDegrees / 0.5)
    expect(partial.inputWork).toBeCloseTo(effort * travelAtTenDegrees)
    expect(partial.outputWork).toBeCloseTo(partial.inputWork)
    expect(partial.complete).toBe(false)

    const end = leverModel(2, fulcrum, 100, 10)
    expect(end.effortTravel).toBeCloseTo(effortArm * Math.sin(Math.PI / 9))
    expect(end.effortTravel).toBe(end.maxEffortTravel)
    expect(end.angleDegrees).toBe(20)
    expect(end.loadRise).toBeCloseTo(loadArm * Math.sin(Math.PI / 9))
    expect(end.activeTime).toBeCloseTo(end.maxEffortTravel / 0.5)
    expect(end.outputWork).toBeCloseTo(end.inputWork)
    expect(end.complete).toBe(true)
  })

  it('scales travel, rise, and time with length at a fixed fulcrum percentage', () => {
    const short = leverModel(1, 60, 200, 10)
    const long = leverModel(4, 60, 200, 10)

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
