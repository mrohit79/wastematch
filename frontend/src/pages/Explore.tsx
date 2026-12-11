import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { materialService } from '../services/materialService'
import type { Material } from '../types'
import SearchBar from '../components/SearchBar'
import FilterBar, { Filters } from '../components/FilterBar'
import MaterialGrid from '../components/MaterialGrid'
import LoadingState from '../components/LoadingState'
import type { Category } from '../types'

export default function Explore() {
  const [searchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>({ category: '', location: '', condition: '', free: '' })
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(queryString)
    setSearch(params.get('q') ?? '')
    setFilters((current) => ({
      ...current,
      category: (params.get('category') as Category | null) ?? '',
    }))
  }, [queryString])

  useEffect(() => {
    const handle = setTimeout(() => {
      setLoading(true)
      setLoadError('')
      materialService
        .list({
          search: search || undefined,
          category: filters.category || undefined,
          location: filters.location || undefined,
          condition: filters.condition || undefined,
          free: filters.free === '' ? undefined : filters.free === 'true',
        })
        .then(setMaterials)
        .catch((error: Error) => {
          setMaterials([])
          setLoadError(error.message)
        })
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(handle)
  }, [search, filters])

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-5 sm:px-6 lg:px-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#e8eddd] px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border-[38px] border-white/30" />
        <div className="relative flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#58764c]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8aa36b]" /> A little less waste, a lot more possibility
            </p>
            <h1 className="display-font mt-3 max-w-3xl text-4xl leading-[1.05] tracking-[-0.035em] text-[#193b2e] sm:text-5xl lg:text-6xl">Find your next useful thing.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#193b2e]/70 sm:text-base">Browse things your neighbours are ready to share, lend, or pass on.</p>
          </div>
          <Link to="/post" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#193b2e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#315a42] md:self-auto">
            Have something to share? <span className="text-[#d6e478]">↗</span>
          </Link>
        </div>
      </section>

      <section className="relative z-10 mx-2 -mt-5 rounded-2xl border border-[#e6e8df] bg-white p-4 shadow-[0_16px_45px_-30px_rgba(27,48,30,0.35)] sm:mx-5 sm:p-6" aria-label="Search and filter items">
        <div className="flex items-center gap-2 pb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#718762]">
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" strokeLinecap="round" />
          </svg>
          Find it, filter it, give it another life
        </div>
        <div className="flex flex-col gap-4">
          <SearchBar value={search} onChange={setSearch} />
          <div className="border-t border-[#edf0e8] pt-4">
            <FilterBar filters={filters} onChange={setFilters} />
          </div>
        </div>
      </section>

      <section className="mt-10 sm:mt-12" aria-live="polite">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718762]">The good stuff</p>
            <h2 className="display-font mt-1 text-3xl tracking-[-0.025em] text-charcoal">Ready for a new home</h2>
          </div>
          {!loading && !loadError && materials.length > 0 && (
            <span className="rounded-full bg-[#e8eddd] px-3.5 py-2 text-xs font-bold text-[#3d6244]">
              {materials.length} {materials.length === 1 ? 'find' : 'finds'}
            </span>
          )}
        </div>

        {loading ? <LoadingState /> : loadError ? (
          <div className="rounded-2xl border border-[#f1d3c8] bg-[#fff8f4] px-5 py-5" role="alert">
            <p className="text-sm font-bold text-charcoal">Could not load the marketplace.</p>
            <p className="mt-1 text-sm text-charcoal/60">{loadError}</p>
            <p className="mt-2 text-xs text-charcoal/50">Check that the WasteMatch backend is running, then refresh this page.</p>
          </div>
        ) : materials.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#cbd2c2] bg-white/60 px-6 py-12 text-center sm:py-16">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8eddd] text-2xl text-[#56734e]">↗</span>
            <h2 className="display-font mt-5 text-3xl text-charcoal">No items found this time.</h2>
            <p className="mt-2 text-sm text-charcoal/55">Try a different search or clear a filter to see what’s nearby.</p>
            <button
              type="button"
              onClick={() => { setSearch(''); setFilters({ category: '', location: '', condition: '', free: '' }) }}
              className="mt-5 rounded-full border border-[#d7dccf] px-5 py-2.5 text-sm font-bold text-[#42634a] transition hover:bg-[#193b2e] hover:text-white"
            >
              Clear search and filters
            </button>
          </div>
        ) : <MaterialGrid materials={materials} />}
      </section>
    </div>
  )
}
