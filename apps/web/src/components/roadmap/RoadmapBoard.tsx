import { ExternalLink, Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  ROADMAP_BUDGET,
  ROADMAP_CERTIFICATIONS,
  ROADMAP_MONTHS,
  ROADMAP_PROJECTS,
  type RoadmapItem,
  TASK_KIND_LABEL,
  type TaskKind,
} from '@/data/roadmap'
import {
  budgetTotals,
  currentRoadmapMonth,
  emptyState,
  isBudgetIncluded,
  monthProgress,
  nextTask,
  overallProgress,
  type ProgressKind,
  type ProgressRow,
  ROADMAP_TABLE,
  type RoadmapState,
  stateFromRows,
} from '@/lib/roadmap'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { cn } from '@/lib/utils'

interface Props {
  /** true sur /admin/roadmap : les cases sont modifiables et enregistrées en base. */
  editable?: boolean
}

const KIND_CLASS: Record<TaskKind, string> = {
  formation: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  certification: 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
  projet: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  visibilite: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
}

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR')

function ItemList({ items, tone }: { items: RoadmapItem[]; tone: string }) {
  return (
    <ul className="mt-4 divide-y divide-border">
      {items.map((item) => (
        <li key={item.title} className="py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{item.title}</span>
            <span className={cn('rounded-full px-2 py-0.5 text-xs', tone)}>{item.when}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
        </li>
      ))}
    </ul>
  )
}

export default function RoadmapBoard({ editable = false }: Props) {
  const [state, setState] = useState<RoadmapState>(emptyState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState<Set<string>>(new Set())
  const current = useMemo(() => currentRoadmapMonth(new Date()), [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      const supabase = createSupabaseBrowserClient()
      const { data, error: err } = await supabase
        .from(ROADMAP_TABLE)
        .select('item_id, kind, checked')
      if (cancelled) return
      if (err) setError('Impossible de charger la progression pour le moment.')
      else setState(stateFromRows(data as ProgressRow[]))
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  async function save(kind: ProgressKind, itemId: string, checked: boolean) {
    if (!editable) return
    const key = `${kind}:${itemId}`
    const previous = state
    const next: RoadmapState = { done: new Set(state.done), budget: new Map(state.budget) }
    if (kind === 'task') {
      if (checked) next.done.add(itemId)
      else next.done.delete(itemId)
    } else {
      next.budget.set(itemId, checked)
    }
    setState(next)
    setSaving((s) => new Set(s).add(key))
    setError(null)

    const supabase = createSupabaseBrowserClient()
    const { error: err } = await supabase
      .from(ROADMAP_TABLE)
      .upsert(
        { item_id: itemId, kind, checked, updated_at: new Date().toISOString() },
        { onConflict: 'kind,item_id' },
      )

    setSaving((s) => {
      const copy = new Set(s)
      copy.delete(key)
      return copy
    })
    if (err) {
      setState(previous)
      setError('La modification n’a pas été enregistrée. Vérifie ta connexion et réessaie.')
    }
  }

  const overall = overallProgress(state.done)
  const upcoming = nextTask(state.done, current)
  const totals = budgetTotals(state.budget)

  return (
    <div className="space-y-12">
      {/* Progression globale */}
      <section className="grid gap-6 rounded-2xl bg-emerald-600 p-6 text-white sm:p-8 md:grid-cols-[1.2fr_1fr] md:items-end">
        <div>
          <p className="text-sm font-medium text-white/80">
            {editable ? 'Mode édition · enregistré automatiquement' : 'Progression en direct'}
          </p>
          <p className="mt-2 max-w-prose text-white/90">
            De développeur TypeScript senior à ingénieur évaluation, sécurité et conformité de l’IA,
            en 13 mois, à raison de 8 à 10 heures par semaine.
          </p>
        </div>
        <div>
          <div className="flex items-end gap-3">
            <span className="text-6xl font-extrabold leading-none tabular-nums">
              {loading ? '…' : `${overall.percent} %`}
            </span>
            {loading && <Loader2 className="mb-2 h-5 w-5 animate-spin" aria-label="Chargement" />}
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-[width] duration-500"
              style={{ width: `${overall.percent}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-white/90">
            {overall.completed} étapes terminées sur {overall.total}
          </p>
          <div className="mt-4 rounded-xl bg-white/95 p-4 text-sm text-neutral-900">
            <span className="block text-xs font-semibold text-neutral-500">Prochaine étape</span>
            {upcoming ? upcoming.text : 'Toutes les étapes sont terminées.'}
          </div>
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
        >
          {error}
        </p>
      )}

      {/* Frise des mois */}
      <nav aria-label="Mois" className="overflow-x-auto">
        <div
          className="grid min-w-[760px] gap-1.5"
          style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}
        >
          {ROADMAP_MONTHS.map((m) => {
            const p = monthProgress(m, state.done)
            return (
              <a
                key={m.key}
                href={`#mois-${m.key}`}
                className={cn(
                  'rounded-lg border-2 p-2 text-xs transition-colors hover:border-foreground/50',
                  m.key === current ? 'border-foreground' : 'border-border',
                )}
              >
                <span className="block font-semibold">{m.label}</span>
                <span className="text-muted-foreground">
                  {p.completed}/{p.total}
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full bg-emerald-500"
                    style={{ width: `${p.ratio * 100}%` }}
                  />
                </span>
              </a>
            )
          })}
        </div>
      </nav>

      {/* Calendrier */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Le calendrier, mois par mois
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {ROADMAP_MONTHS.map((m) => {
            const p = monthProgress(m, state.done)
            return (
              <article
                key={m.key}
                id={`mois-${m.key}`}
                className={cn(
                  'scroll-mt-24 rounded-2xl border-2 bg-card p-5',
                  m.key === current ? 'border-emerald-500' : 'border-border',
                )}
              >
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold">{m.label}</h3>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                    {p.completed} / {p.total}
                  </span>
                </header>
                <p className="mt-1 text-sm text-muted-foreground">{m.goal}</p>
                <ul className="mt-3 divide-y divide-border">
                  {m.tasks.map((t) => {
                    const done = state.done.has(t.id)
                    const busy = saving.has(`task:${t.id}`)
                    return (
                      <li key={t.id} className="flex items-start gap-3 py-2.5">
                        <input
                          id={`task-${t.id}`}
                          type="checkbox"
                          checked={done}
                          disabled={!editable || loading || busy}
                          onChange={(e) => save('task', t.id, e.target.checked)}
                          className="mt-1 h-5 w-5 shrink-0 accent-emerald-600 disabled:opacity-100"
                        />
                        <div className="min-w-0 flex-1">
                          <label
                            htmlFor={`task-${t.id}`}
                            className={cn(
                              'text-sm',
                              done && 'text-muted-foreground line-through',
                              editable && 'cursor-pointer',
                            )}
                          >
                            {t.text}
                          </label>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className={cn('rounded-full px-2 py-0.5', KIND_CLASS[t.kind])}>
                              {TASK_KIND_LABEL[t.kind]}
                            </span>
                            {t.url && (
                              <a
                                href={t.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
                              >
                                Ouvrir le lien <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            {busy && (
                              <Loader2
                                className="h-3 w-3 animate-spin"
                                aria-label="Enregistrement"
                              />
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </article>
            )
          })}
        </div>
      </section>

      {/* Certifications et projets */}
      <section className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Les certifications visées</h2>
          <ItemList
            items={ROADMAP_CERTIFICATIONS}
            tone="bg-pink-500/15 text-pink-700 dark:text-pink-300"
          />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Les projets du portfolio</h2>
          <ItemList
            items={ROADMAP_PROJECTS}
            tone="bg-amber-500/15 text-amber-700 dark:text-amber-300"
          />
        </div>
      </section>

      {/* Budget */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Le budget</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-pink-200 p-5 text-pink-950">
            <span className="text-sm">Total retenu</span>
            <strong className="block text-3xl font-extrabold">{fmt(totals.usd)} $</strong>
            <span className="text-sm">environ {fmt(totals.xof)} FCFA</span>
          </div>
          <div className="rounded-2xl border-2 border-border p-5">
            <span className="text-sm">À mettre de côté par mois sur 12 mois</span>
            <strong className="block text-3xl font-extrabold">{fmt(totals.monthlyUsd)} $</strong>
            <span className="text-sm">environ {fmt(totals.monthlyXof)} FCFA</span>
          </div>
          <div className="rounded-2xl border-2 border-border p-5">
            <span className="text-sm">Lignes retenues</span>
            <strong className="block text-3xl font-extrabold">{totals.count}</strong>
            <span className="text-sm">sur {totals.total}</span>
          </div>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                <th className="py-2 pr-3 font-medium">Retenu</th>
                <th className="py-2 pr-3 font-medium">Poste</th>
                <th className="py-2 pr-3 font-medium">Quand</th>
                <th className="py-2 pr-3 font-medium">Priorité</th>
                <th className="py-2 text-right font-medium">Coût</th>
              </tr>
            </thead>
            <tbody>
              {ROADMAP_BUDGET.map((b) => {
                const on = isBudgetIncluded(b, state.budget)
                return (
                  <tr key={b.id} className="border-b border-border align-top">
                    <td className="py-2.5 pr-3">
                      <input
                        type="checkbox"
                        aria-label={`Retenir : ${b.label}`}
                        checked={on}
                        disabled={!editable || loading || saving.has(`budget:${b.id}`)}
                        onChange={(e) => save('budget', b.id, e.target.checked)}
                        className="h-5 w-5 accent-emerald-600 disabled:opacity-100"
                      />
                    </td>
                    <td className={cn('py-2.5 pr-3', !on && 'text-muted-foreground')}>
                      {b.label}
                      {b.note && (
                        <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
                          {b.note}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">{b.when}</td>
                    <td className="py-2.5 pr-3">{b.priority}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">{fmt(b.usd)} $</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Conversion à environ 561 FCFA pour 1 $. Les montants marqués « estimation » varient selon
          les promotions ou la consommation d’API ; les autres sont les prix publics relevés en
          décembre 2026. L’ISO 42001 (environ 2 800 €) est prévue pour 2028 et reste hors budget
          2027.
        </p>
      </section>
    </div>
  )
}
