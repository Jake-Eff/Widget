import { describe, expect, it } from 'vitest'
import { checkChallenge } from './challenges'
import { leverModel, pulleyModel } from './model'

describe('checkChallenge', () => {
  it('requires both 2× mechanical advantage and a full pulley lift', () => {
    expect(checkChallenge({ mode: 'pulleys', model: pulleyModel(0, 100, 1) })).toContain('Count the rope strands')
    expect(checkChallenge({ mode: 'pulleys', model: pulleyModel(1, 100, 1) })).toContain('0.50 m left to rise')
    expect(checkChallenge({ mode: 'pulleys', model: pulleyModel(1, 100, 1.999) })).toContain('less than 0.01 m')
    expect(checkChallenge({ mode: 'pulleys', model: pulleyModel(1, 120, 2) })).toContain('pulled 2.00 m with 60.00 N')
  })

  it('requires both 3× mechanical advantage and the lever rotation limit', () => {
    expect(checkChallenge({ mode: 'levers', model: leverModel(2, { push: 0, fulcrum: 74, load: 100 }, 100, 10) })).toContain('Compare the arm lengths')

    const lever = leverModel(2, { push: 0, fulcrum: 75, load: 100 }, 100, 0)
    expect(checkChallenge({ mode: 'levers', model: lever })).toContain('20.00° left to rotate')
    const nearlyComplete = leverModel(2, { push: 0, fulcrum: 75, load: 100 }, 100, lever.maxEffortTravel - 0.000001)
    expect(checkChallenge({ mode: 'levers', model: nearlyComplete })).toContain('less than 0.01°')
    expect(checkChallenge({ mode: 'levers', model: leverModel(2, { push: 0, fulcrum: 75, load: 100 }, 100, 10) })).toContain('pushed 0.51 m with 33.33 N')
  })
})
