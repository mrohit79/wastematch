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
    <div className="max-w-7xl mx-auto px-5 py-10 md:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <p className="text-xs font-semibold uppercase text-forest-700">The marketplace</p>
          <h1 className="display-font text-3xl sm:text-4xl mt-2">Find your next useful thing.</h1>
          <p className="text-charcoal/55 text-sm mt-2">Browse items available to borrow or receive as a donation.</p>
        </div>
        <Link to="/post" className="text-sm font-semibold text-forest-700 underline decoration-forest-300 underline-offset-4">List an item</Link>
      </div>

      <div className="border-y border-charcoal/10 py-5 mb-7 flex flex-col gap-4">
        <SearchBar value={search} onChange={setSearch} />
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      {loading ? <LoadingState /> : loadError ? (
        <div className="border-l-2 border-[#c65b3c] bg-white px-5 py-4" role="alert">
          <p className="text-sm font-semibold">Could not load the marketplace.</p>
          <p className="mt-1 text-sm text-charcoal/60">{loadError}</p>
          <p className="mt-2 text-xs text-charcoal/50">Check that the WasteMatch backend is running, then refresh this page.</p>
        </div>
      ) : materials.length === 0 ? (
        <div className="border-y border-charcoal/10 py-12 text-center">
          <h2 className="text-lg font-semibold">No items match those filters.</h2>
          <p className="mt-1 text-sm text-charcoal/55">Try another locality or clear a filter.</p>
          <button
            type="button"
            onClick={() => { setSearch(''); setFilters({ category: '', location: '', condition: '', free: '' }) }}
            className="mt-4 text-sm font-semibold text-forest-700 underline underline-offset-4"
          >
            Clear search and filters
          </button>
        </div>
      ) : <MaterialGrid materials={materials} />}
    </div>
  )
}
