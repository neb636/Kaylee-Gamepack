// The character lab's cast browser: a portrait of everyone, a search, the countries, and Filters (scene, species, who
// they are, how they're made, whether they talk, what they wear). Tap a portrait to put them on the turntable; with
// Line up on, taps add and take away. It is the left column on a wide screen and the Cast tab everywhere else.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Button, Chip, Icon, IconButton, SearchField, Select } from '../../../labs/ui'
import type { LabApi } from './api'
import { CAST, COUNTRIES, type CastEntry } from './catalog'
import { countryCounts, FACETS, FACET_IDS, isFiltered, NO_FILTER, optionCounts, optionName, picks, sections, type CastFilter, type FacetId, type GroupBy } from './facets'
import { usePortrait, type Portraits } from './portraits'

const GROUP_BY: { id: GroupBy; label: string }[] = [
  { id: 'scene', label: 'By scene' },
  { id: 'species', label: 'By species' },
  { id: 'name', label: 'A to Z' },
]

export function CastBrowser({
  lab,
  lineup,
  setLineup,
  onPicked,
  searchRef,
  onClose,
}: {
  lab: LabApi
  /** Line up: a tap adds someone to the stage (or takes them off) instead of swapping. */
  lineup: boolean
  setLineup: (on: boolean) => void
  /** Someone was picked for the turntable (a sheet steps down to show them). */
  onPicked: () => void
  searchRef: RefObject<HTMLInputElement | null>
  /** The column's own hide button (a wide screen). */
  onClose?: () => void
}) {
  const { filter, setFilter, shown, view } = lab
  const [facets, setFacets] = useState(false)
  const on = picks(filter)
  const list = useRef<HTMLDivElement>(null)

  // Tiles on screen ask for their portraits (the ones just scrolled to go first).
  useEffect(() => {
    const root = list.current
    if (!root || facets) return
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) lab.portraits.want((e.target as HTMLElement).dataset.cast!)
      },
      { root, rootMargin: '200px 0px' },
    )
    root.querySelectorAll('[data-cast]').forEach((el) => seen.observe(el))
    return () => seen.disconnect()
  }, [shown, filter.by, facets, lab.portraits])

  // Whoever is on the turntable stays in view in the list (the arrow keys walk it).
  useEffect(() => {
    list.current?.querySelector(`[data-cast="${CSS.escape(view.selected)}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [view.selected, facets])

  const countries = countryCounts(filter)
  const drop = (id: FacetId, option: string) => setFilter({ [id]: filter[id].filter((x) => x !== option) })

  const countryRow = (
    <div className="cb-countries" role="group" aria-label="Country">
        {COUNTRIES.map((c) => (
          <Chip key={c.id} aria-pressed={filter.country === c.id} data-country={c.id} onClick={() => setFilter({ country: c.id })}>
            {c.name}
            <small>{countries.get(c.id) ?? 0}</small>
          </Chip>
        ))}
      </div>
  )

  return (
    <div className="cb">
      <div className="cb-head">
        <SearchField
          className="cb-search"
          iconSize={16}
          inputRef={searchRef}
          value={filter.q}
          placeholder="Search"
          aria-label="Search the cast"
          enterKeyHint="search"
          onChange={(q) => setFilter({ q })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && shown[0]) {
              lab.select(shown[0].id)
              onPicked()
              e.currentTarget.blur()
            }
            if (e.key === 'Escape') {
              setFilter({ q: '' })
              e.currentTarget.blur()
            }
          }}
        >
          {filter.q ? (
            <button type="button" className="cb-clear" aria-label="Clear the search" onClick={() => setFilter({ q: '' })}>
              <Icon name="x" size={14} />
            </button>
          ) : (
            <span className="cb-kbd">⌘K</span>
          )}
        </SearchField>
        <button type="button" className="cb-filter" aria-expanded={facets} aria-label={on ? `Filters (${on} on)` : 'Filters'} onClick={() => setFacets((f) => !f)}>
          <Icon name="filter" size={16} />
          <span>Filters</span>
          {on > 0 && <b>{on}</b>}
        </button>
        {onClose && <IconButton icon="panel" label="Hide the cast" small onClick={onClose} />}
      </div>

      {facets ? (
        <FacetPanel filter={filter} setFilter={setFilter} count={shown.length} onDone={() => setFacets(false)}>
          {countryRow}
        </FacetPanel>
      ) : (
        <div className="cb-list cl-panel-scroll" ref={list}>
          {countryRow}
          {on > 0 && (
            <div className="cb-picked" aria-label="Filters on">
              {FACET_IDS.flatMap((id) =>
                filter[id].map((option) => (
                  <button key={`${id}/${option}`} type="button" className="cb-pick" aria-label={`Remove the filter ${optionName(id, option)}`} onClick={() => drop(id, option)}>
                    {optionName(id, option)}
                    <Icon name="x" size={12} />
                  </button>
                )),
              )}
              <button type="button" className="cb-reset" onClick={() => setFilter({ ...NO_FILTER, by: filter.by, country: filter.country, q: filter.q })}>
                Clear
              </button>
            </div>
          )}
          <div className="cb-meta">
            <span className="cl-sub" role="status">
              {shown.length === CAST.length ? `${CAST.length} characters` : `${shown.length} of ${CAST.length}`}
            </span>
            <span style={{ flex: 1 }} />
            <Select value={filter.by} label={GROUP_BY.find((g) => g.id === filter.by)!.label} options={GROUP_BY} align="right" onChange={(by) => setFilter({ by })} />
            <Chip className="cb-lineup" aria-pressed={lineup} title="Stand several side by side: each tap adds one or takes one away" onClick={() => setLineup(!lineup)}>
              <Icon name="users" size={15} />
              Line up
            </Chip>
          </div>
          <div className="cb-sections">
            {sections(shown, filter.by).map((s) => (
              <section key={s.id}>
                <h4 className="cb-section">
                  {s.name}
                  <small>{s.list.length}</small>
                </h4>
                <div className="cb-grid">
                  {s.list.map((e) => (
                    <Tile
                      key={e.id}
                      e={e}
                      portraits={lab.portraits}
                      selected={e.id === view.selected}
                      staged={view.ids.length > 1 && view.ids.includes(e.id)}
                      lineup={lineup}
                      onPick={() => {
                        if (lineup) lab.toggleLineup(e.id)
                        else {
                          lab.select(e.id)
                          onPicked()
                        }
                      }}
                      onAdd={() => lab.toggleLineup(e.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
            {!shown.length && (
              <div className="cb-none">
                <strong>Nobody matches</strong>
                <span className="cl-sub">{filter.q.trim() ? `No one called “${filter.q.trim()}” with these filters.` : 'No one has all of these at once.'}</span>
                {isFiltered(filter) && <Button onClick={() => setFilter({ ...NO_FILTER, by: filter.by })}>Show everyone</Button>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** One character: their portrait and name. The corner button (a mouse) adds them to the lineup without a mode. */
function Tile({ e, portraits, selected, staged, lineup, onPick, onAdd }: { e: CastEntry; portraits: Portraits; selected: boolean; staged: boolean; lineup: boolean; onPick: () => void; onAdd: () => void }) {
  const src = usePortrait(portraits, e.id)
  return (
    <div className={`cb-tile${staged ? ' staged' : ''}`} aria-current={selected}>
      <button type="button" className="cb-face" data-cast={e.id} title={`${e.name}: ${e.who}`} aria-pressed={lineup ? staged : undefined} onClick={onPick}>
        <span className="cb-pic" style={src ? undefined : { ['--fur' as string]: e.color }}>
          {src ? <img src={src} alt="" draggable={false} /> : <i />}
        </span>
        <span className="cb-name">{e.name}</span>
      </button>
      {staged ? (
        <span className="cb-check" aria-hidden="true">
          <Icon name="check" size={12} />
        </span>
      ) : null}
      {!lineup && (
        <button type="button" className="cb-add" aria-label={staged ? `Take ${e.name} off the stage` : `Stand ${e.name} beside them`} title={staged ? 'Take off the stage' : 'Add to the lineup'} onClick={onAdd}>
          <Icon name={staged ? 'minus' : 'plus'} size={13} />
        </button>
      )}
    </div>
  )
}

/** Every facet as a row of chips with how many each would show. A pick in one facet narrows the counts in the others. */
function FacetPanel({ filter, setFilter, count, onDone, children }: { filter: CastFilter; setFilter: (patch: Partial<CastFilter>) => void; count: number; onDone: () => void; children: ReactNode }) {
  const flip = (id: FacetId, option: string) => setFilter({ [id]: filter[id].includes(option) ? filter[id].filter((x) => x !== option) : [...filter[id], option] })
  const on = picks(filter)
  return (
    <>
      <div className="cb-facets cl-panel-scroll">
        {children}
        {FACETS.map((f) => {
          const counts = optionCounts(filter, f.id)
          // Choices nobody would match are left out (a scene of another country, an animal that never talks).
          const options = f.options.filter((o) => counts.get(o.id) || filter[f.id].includes(o.id))
          if (!options.length) return null
          return (
            <section key={f.id} className="cb-facet" data-facet={f.id}>
              <h4 className="cb-section">
                {f.name}
                {filter[f.id].length > 0 && (
                  <button type="button" className="cb-reset" onClick={() => setFilter({ [f.id]: [] })}>
                    Clear
                  </button>
                )}
              </h4>
              <div className="cl-chips">
                {options.map((o) => (
                  <Chip key={o.id} aria-pressed={filter[f.id].includes(o.id)} data-option={o.id} onClick={() => flip(f.id, o.id)}>
                    {o.name}
                    <small>{counts.get(o.id) ?? 0}</small>
                  </Chip>
                ))}
              </div>
            </section>
          )
        })}
      </div>
      <div className="cb-facets-foot">
        <Button disabled={!on} onClick={() => setFilter({ ...NO_FILTER, by: filter.by, country: filter.country, q: filter.q })}>
          Clear all
        </Button>
        <Button primary onClick={onDone}>
          {count === 1 ? 'Show 1 character' : `Show ${count} characters`}
        </Button>
      </div>
    </>
  )
}
