import {
  type BudgetLine,
  ROADMAP_BUDGET,
  ROADMAP_MONTHS,
  type RoadmapMonth,
  type RoadmapTask,
  XOF_PER_USD,
} from '@/data/roadmap'

export type ProgressKind = 'task' | 'budget'

export interface ProgressRow {
  item_id: string
  kind: ProgressKind
  checked: boolean
}

export interface RoadmapState {
  /** Ids des tâches terminées. */
  done: Set<string>
  /** Choix enregistrés pour les lignes de budget (absent = valeur par défaut). */
  budget: Map<string, boolean>
}

export const ROADMAP_TABLE = 'roadmap_progress'

export function emptyState(): RoadmapState {
  return { done: new Set(), budget: new Map() }
}

export function stateFromRows(rows: ProgressRow[] | null | undefined): RoadmapState {
  const state = emptyState()
  for (const row of rows ?? []) {
    if (row.kind === 'task' && row.checked) state.done.add(row.item_id)
    if (row.kind === 'budget') state.budget.set(row.item_id, row.checked)
  }
  return state
}

export function allTasks(
  months: RoadmapMonth[] = ROADMAP_MONTHS,
): Array<RoadmapTask & { month: string }> {
  return months.flatMap((m) => m.tasks.map((t) => ({ ...t, month: m.key })))
}

export function overallProgress(done: Set<string>, months: RoadmapMonth[] = ROADMAP_MONTHS) {
  const tasks = allTasks(months)
  const completed = tasks.filter((t) => done.has(t.id)).length
  const total = tasks.length
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) }
}

export function monthProgress(month: RoadmapMonth, done: Set<string>) {
  const completed = month.tasks.filter((t) => done.has(t.id)).length
  const total = month.tasks.length
  return { completed, total, ratio: total === 0 ? 0 : completed / total }
}

/** Mois local au format YYYY-MM. */
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** Le mois en cours, ramené dans les bornes de la feuille de route. */
export function currentRoadmapMonth(date: Date, months: RoadmapMonth[] = ROADMAP_MONTHS): string {
  const key = monthKey(date)
  if (months.some((m) => m.key === key)) return key
  return key < months[0].key ? months[0].key : months[months.length - 1].key
}

/** Première tâche non faite à partir du mois en cours, sinon la plus ancienne non faite. */
export function nextTask(
  done: Set<string>,
  current: string,
  months: RoadmapMonth[] = ROADMAP_MONTHS,
) {
  const tasks = allTasks(months)
  return (
    tasks.find((t) => !done.has(t.id) && t.month >= current) ??
    tasks.find((t) => !done.has(t.id)) ??
    null
  )
}

export function isBudgetIncluded(line: BudgetLine, budget: Map<string, boolean>): boolean {
  return budget.get(line.id) ?? line.includedByDefault
}

export function budgetTotals(budget: Map<string, boolean>, lines: BudgetLine[] = ROADMAP_BUDGET) {
  const included = lines.filter((l) => isBudgetIncluded(l, budget))
  const usd = included.reduce((sum, l) => sum + l.usd, 0)
  return {
    usd,
    xof: usd * XOF_PER_USD,
    monthlyUsd: usd / 12,
    monthlyXof: (usd * XOF_PER_USD) / 12,
    count: included.length,
    total: lines.length,
  }
}
