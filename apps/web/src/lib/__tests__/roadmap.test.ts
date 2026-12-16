import { describe, expect, it } from 'vitest'
import { ROADMAP_BUDGET, ROADMAP_MONTHS, type RoadmapMonth } from '@/data/roadmap'
import {
  allTasks,
  budgetTotals,
  currentRoadmapMonth,
  monthProgress,
  nextTask,
  overallProgress,
  stateFromRows,
} from '@/lib/roadmap'

const months: RoadmapMonth[] = [
  {
    key: '2027-01',
    label: 'Janv.',
    goal: '',
    tasks: [
      { id: 'a', kind: 'formation', text: 'A' },
      { id: 'b', kind: 'projet', text: 'B' },
    ],
  },
  { key: '2027-02', label: 'Févr.', goal: '', tasks: [{ id: 'c', kind: 'projet', text: 'C' }] },
]

describe('roadmap data', () => {
  it('has unique task ids', () => {
    const ids = allTasks(ROADMAP_MONTHS).map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has unique budget ids', () => {
    const ids = ROADMAP_BUDGET.map((b) => b.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('stateFromRows', () => {
  it('keeps only checked tasks and every budget choice', () => {
    const s = stateFromRows([
      { item_id: 'a', kind: 'task', checked: true },
      { item_id: 'b', kind: 'task', checked: false },
      { item_id: 'b7', kind: 'budget', checked: true },
      { item_id: 'b1', kind: 'budget', checked: false },
    ])
    expect([...s.done]).toEqual(['a'])
    expect(s.budget.get('b7')).toBe(true)
    expect(s.budget.get('b1')).toBe(false)
  })

  it('handles null', () => {
    expect(stateFromRows(null).done.size).toBe(0)
  })
})

describe('progress', () => {
  it('computes overall and monthly progress', () => {
    const done = new Set(['a', 'c'])
    expect(overallProgress(done, months)).toEqual({ completed: 2, total: 3, percent: 67 })
    expect(monthProgress(months[0], done)).toEqual({ completed: 1, total: 2, ratio: 0.5 })
  })

  it('clamps the current month to the roadmap range', () => {
    expect(currentRoadmapMonth(new Date(2026, 5, 1), months)).toBe('2027-01')
    expect(currentRoadmapMonth(new Date(2027, 1, 10), months)).toBe('2027-02')
    expect(currentRoadmapMonth(new Date(2028, 0, 1), months)).toBe('2027-02')
  })

  it('finds the next task from the current month, then falls back to older ones', () => {
    expect(nextTask(new Set(), '2027-02', months)?.id).toBe('c')
    expect(nextTask(new Set(['c']), '2027-02', months)?.id).toBe('a')
    expect(nextTask(new Set(['a', 'b', 'c']), '2027-02', months)).toBeNull()
  })
})

describe('budgetTotals', () => {
  it('uses defaults when nothing is saved', () => {
    const expected = ROADMAP_BUDGET.filter((b) => b.includedByDefault).reduce(
      (s, b) => s + b.usd,
      0,
    )
    expect(budgetTotals(new Map()).usd).toBe(expected)
  })

  it('applies saved choices over defaults', () => {
    const base = budgetTotals(new Map()).usd
    const t = budgetTotals(
      new Map([
        ['b6', false],
        ['b7', true],
      ]),
    )
    expect(t.usd).toBe(base - 799 + 60)
    expect(t.monthlyUsd).toBeCloseTo(t.usd / 12)
  })
})
