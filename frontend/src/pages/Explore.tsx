import { useEffect, useState } from 'react'
import { materialService } from '../services/materialService'
import type { Material } from '../types'
import SearchBar from '../components/SearchBar'
import FilterBar, { Filters } from '../components/FilterBar'
import MaterialGrid from '../components/MaterialGrid'
import LoadingState from '../components/LoadingState'

export default function Explore() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>({ category: '', location: '', condition: '', free: '' })

  useEffect(() => {
    const handle = setTimeout(() => {
      setLoading(true)
      materialService
        .list({
          search: search || undefined,
          category: filters.category || undefined,
          location: filters.location || undefined,
          condition: filters.condition || undefined,
          free: filters.free === '' ? undefined : filters.free === 'true',
        })
        .then(setMaterials)
        .catch(() => setMaterials([]))
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(handle)
  }, [search, filters])

  return (
    <div className="max-w-6xl mx-auto px-5 py-12">
      <h1 className="text-2xl font-bold mb-1">Explore Materials</h1>
      <p className="text-charcoal/55 text-sm mb-6">Browse surplus materials people nearby no longer need.</p>

      <div className="flex flex-col gap-4 mb-8">
        <SearchBar value={search} onChange={setSearch} />
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      {loading ? <LoadingState /> : <MaterialGrid materials={materials} />}
    </div>
  )
}
