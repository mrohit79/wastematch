import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MaterialCard from '../components/MaterialCard'
import { materialService } from '../services/materialService'
import type { Category, Material } from '../types'
import { formatCategory } from '../utils/format'

const quickCategories: Category[] = ['FURNITURE', 'WOOD', 'CONSTRUCTION_MATERIALS', 'HOUSEHOLD', 'OFFICE_SUPPLIES']

export default function Home() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    materialService.list()
      .then((items) => setMaterials(items.slice(0, 6)))
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [])

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : '/explore')
  }

  return (
    <div>
      <section className="max-w-7xl mx-auto px-5 pt-10 pb-12 md:pt-16 md:pb-16 grid lg:grid-cols-[1fr_0.9fr] gap-10 lg:gap-14 items-center">
        <div>
          <p className="text-xs font-semibold uppercase text-forest-700">A neighbourhood reuse marketplace</p>
          <h1 className="display-font text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] mt-4 max-w-2xl">
            Good things deserve a second owner.
          </h1>
          <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-charcoal/65">
            Find useful items people nearby are sharing or lending. Request what you need, then arrange a safe handoff together.
          </p>

          <form onSubmit={submitSearch} className="mt-7 flex flex-col sm:flex-row gap-2 max-w-xl">
            <label className="sr-only" htmlFor="market-search">Search the marketplace</label>
            <input
              id="market-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Try ‘wood offcuts’ or ‘desk’"
              className="min-w-0 flex-1 rounded-md border border-charcoal/20 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300"
            />
            <button type="submit" className="rounded-md bg-forest-700 px-6 py-3 text-sm font-semibold text-white hover:bg-forest-900">
              Search items
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-charcoal/55">
            <span>Free donations</span><span className="text-forest-600" aria-hidden="true">/</span>
            <span>Borrow by the hour, day, or week</span><span className="text-forest-600" aria-hidden="true">/</span>
            <span>Local handoffs</span>
          </div>
          <Link to="/post" className="inline-flex mt-7 text-sm font-semibold text-forest-700 underline decoration-forest-300 underline-offset-4 hover:text-forest-900">
            Have something to pass on? List it
          </Link>
        </div>

        <div className="relative min-h-[320px] sm:min-h-[420px] overflow-hidden bg-[#dbe3d1]">
          <img
            src="https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1400&q=85"
            alt="A refurbished side table ready for its next home"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white">
            <p className="text-xs uppercase text-white/75">Borrow more. Waste less.</p>
            <p className="display-font text-2xl sm:text-3xl mt-1">Pass it on, close to home.</p>
          </div>
          <div className="absolute top-4 left-4 bg-white/95 px-3 py-2 text-xs font-semibold text-forest-900">
            From one neighbour to another
          </div>
        </div>
      </section>

      <section className="border-y border-charcoal/10 bg-[#eff2e9]">
        <div className="max-w-7xl mx-auto px-5 py-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
          <h2 className="shrink-0 text-sm font-semibold">Browse by material</h2>
          <div className="flex flex-wrap gap-2">
            {quickCategories.map((category) => (
              <Link
                key={category}
                to={`/explore?category=${category}`}
                className="border border-charcoal/15 bg-white/70 px-3 py-2 text-xs font-medium text-charcoal/75 hover:border-forest-600 hover:text-forest-800"
              >
                {formatCategory(category)}
              </Link>
            ))}
            <Link to="/explore" className="px-3 py-2 text-xs font-semibold text-forest-700 hover:text-forest-900">All items</Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 py-12 md:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase text-forest-700">Freshly listed</p>
            <h2 className="display-font text-3xl sm:text-4xl mt-2">Good finds, close by.</h2>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-forest-700 hover:text-forest-900">Browse the marketplace →</Link>
        </div>

        {loading ? (
          <p className="py-12 text-sm text-charcoal/50">Loading available listings…</p>
        ) : loadError ? (
          <div className="border-l-2 border-[#c65b3c] bg-white px-5 py-4">
            <p className="text-sm font-semibold">The marketplace could not be reached.</p>
            <p className="mt-1 text-sm text-charcoal/60">{loadError}</p>
            <Link to="/explore" className="inline-block mt-3 text-sm font-semibold text-forest-700">Try browsing all items</Link>
          </div>
        ) : materials.length === 0 ? (
          <div className="border-y border-charcoal/10 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h3 className="text-lg font-semibold">You can be the first to list something.</h3>
              <p className="mt-1 text-sm text-charcoal/55">A spare shelf, leftover tiles, or supplies could be just what someone needs.</p>
            </div>
            <Link to="/post" className="shrink-0 rounded-md bg-forest-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-forest-900">List an item</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {materials.map((material) => <MaterialCard key={material.id} material={material} />)}
          </div>
        )}
      </section>

      <section className="bg-forest-900 text-white">
        <div className="max-w-7xl mx-auto px-5 py-10 md:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs uppercase text-[#c8d6b9]">Have a specific need?</p>
            <h2 className="display-font text-3xl sm:text-4xl mt-2">Ask the neighbourhood.</h2>
            <p className="text-sm text-white/70 mt-2">Post what you are looking for and let nearby members find you.</p>
          </div>
          <Link to="/requirements" className="inline-flex items-center justify-center border border-white/40 px-5 py-3 text-sm font-semibold hover:bg-white/10">Post a request</Link>
        </div>
      </section>
    </div>
  )
}