'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ChevronDown, Loader2, SearchX, SlidersHorizontal } from 'lucide-react'
import FilterChipsBar from './FilterChipsBar'
import FilterSidebar from './FilterSidebar'
import PropertyCard from './PropertyCard'
import CategoryChips, { META } from '@/components/CategoryChips'
import PropertySlider from './PropertySlider'

const CATEGORIES = ['All', 'Residential', 'Commercial', 'Industrial', 'Farm & Agri']

export default function FindProperty() {
  const searchParams = useSearchParams()
  const initialCat = CATEGORIES.includes(searchParams.get('category'))
    ? searchParams.get('category')
    : 'All'
  const [filters, setFilters] = useState({})
  const [showFilters, setShowFilters] = useState(false)
  const [cat, setCat] = useState(initialCat)
  const [sort, setSort] = useState('recent')
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      const merged = { ...filters, sort }
      if (cat !== 'All') merged.category = cat
      Object.entries(merged).forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== false) params.set(k, String(v))
      })
      params.set('limit', '24')
      const res = await fetch(`/api/properties?${params.toString()}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load properties')
      setItems(data.items)
      setTotal(data.total)
    } catch (e) {
      setError(e.message)
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [filters, cat, sort])

  useEffect(() => {
    load()
  }, [load])

  // filters set in the panel (not the category), shown as a badge on the Filters button
  const filterCount =
    Object.values(filters).filter((v) => v !== undefined && v !== '' && v !== false).length + (sort !== 'recent' ? 1 : 0)

  // icon + colour for the phone category dropdown
  const [CatIcon, catColor] = META[cat] || META.All

  const activeChips = [
    cat !== 'All' && cat,
    filters.locality,
    filters.verified && 'Verified',
    filters.rera && 'RERA',
  ].filter(Boolean)

  return (
    <>
      <FilterChipsBar initial={activeChips} sort={sort} onSort={setSort} />

      {/* ---------- phones: heading, then the category dropdown and Filters side by side ---------- */}
      <div className="border-b border-slate-200 bg-white px-4 pb-5 pt-5 sm:hidden">
        <h1 className="truncate text-[22px] font-bold leading-tight text-navy-900">
          {activeChips.length ? `Showing ${activeChips.join(' · ')}` : 'Showing all properties'}
        </h1>
        <div className="mt-4 flex gap-3">
          {/* category, with the category's own icon and colour */}
          <div className="relative min-w-0 flex-1" style={{ '--c': catColor }}>
            <span className="pointer-events-none absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--c)_13%,white)] text-[color:var(--c)]">
              <CatIcon className="h-[18px] w-[18px]" strokeWidth={2.25} />
            </span>
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              aria-label="Property category"
              className="h-12 w-full appearance-none truncate rounded-xl border border-slate-300 bg-white pl-12 pr-10 text-[15px] font-semibold text-navy-900 transition focus:border-brand focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All properties' : c}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500" />
          </div>

          {/* Filters (sorting lives inside the panel on phones) */}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`relative inline-flex h-12 shrink-0 items-center gap-2 rounded-xl border px-4 text-[15px] font-medium transition ${
              showFilters ? 'border-navy-900 bg-navy-900 text-white' : 'border-slate-300 bg-white text-navy-900'
            }`}
          >
            <SlidersHorizontal className="h-[18px] w-[18px]" /> Filters
            {filterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-800 px-1.5 text-[11px] font-bold text-white ring-2 ring-white">
                {filterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7">
        <button
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          className={`mb-4 hidden items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold transition sm:inline-flex lg:hidden ${
            showFilters
              ? 'bg-navy-900 text-white'
              : 'border border-slate-300 bg-white text-navy-800 shadow-[0_2px_10px_-4px_rgba(8,26,51,0.25)] hover:border-slate-400'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" /> {showFilters ? 'Hide filters' : 'Filters'}
          {!showFilters && filterCount > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-800 px-1.5 text-[11px] font-bold text-white">
              {filterCount}
            </span>
          )}
        </button>

        <div className="flex flex-col gap-7 lg:flex-row">
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block lg:w-[280px] lg:shrink-0`}>
            <FilterSidebar sort={sort} onSort={setSort} onApply={(f) => { setFilters(f); setShowFilters(false) }} />
          </aside>

          <div className="min-w-0 flex-1">
            {/* Category tabs (tablet and up; phones pick the category from the dropdown at the top) */}
            <CategoryChips items={CATEGORIES} value={cat} onChange={setCat} className="mb-5 hidden sm:flex" />

            {/* on phones the slider shows its own count */}
            <div className={`mb-5 items-center justify-between ${!loading && !error && items.length > 0 ? 'hidden sm:flex' : 'flex'}`}>
              <h2 className="text-[15px] font-semibold text-navy-800">
                {loading ? 'Loading…' : `${total} ${total === 1 ? 'property' : 'properties'} found`}
              </h2>
            </div>

            {loading ? (
              <div className="flex justify-center py-24 text-slate-400">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 py-16 text-center text-[14px] text-red-600">
                {error}
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
                <SearchX className="h-9 w-9 text-slate-300" />
                <p className="mt-3 text-[15px] font-semibold text-navy-800">No properties match</p>
                <p className="mt-1 text-[13.5px] text-slate-500">
                  Try widening your filters or clearing the budget range.
                </p>
              </div>
            ) : (
              <>
                {/* phones: swipe through one card at a time */}
                <div className="sm:hidden">
                  <PropertySlider items={items} total={total} />
                </div>
                {/* tablet and up: the grid */}
                <div className="hidden gap-6 sm:grid sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((p) => (
                    <PropertyCard key={p.id} {...p} className="w-full" />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
