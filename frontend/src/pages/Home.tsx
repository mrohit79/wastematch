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
    <div className="pb-16">
      <section className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#193b2e] text-[#f8f6ec] shadow-[0_24px_70px_-35px_rgba(25,59,46,0.65)]">
          <div className="pointer-events-none absolute -right-32 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-[22rem] w-[22rem] rounded-full border border-white/10" />
          <div className="grid min-h-[530px] lg:grid-cols-[1fr_0.92fr]">
            <div className="flex flex-col items-start justify-center px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#d5e5bb]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d6e478]" />
                The neighbourhood reuse market
              </span>
              <h1 className="display-font mt-7 max-w-[650px] text-[3.4rem] leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-[4.6rem]">
                Good stuff deserves <span className="text-[#d6e478]">another go.</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-7 text-white/70 sm:text-lg">
                Find the useful things hiding just around the corner. Give your surplus a new home, or find the missing piece for your next project.
              </p>

              <form onSubmit={submitSearch} className="mt-8 flex w-full max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row sm:items-center">
                <label className="sr-only" htmlFor="market-search">Search the marketplace</label>
                <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                  <svg aria-hidden="true" className="shrink-0 text-[#50735b]" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" strokeLinecap="round" />
                  </svg>
                  <input
                    id="market-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Try wood offcuts, a desk, or tiles…"
                    className="h-12 min-w-0 flex-1 border-0 bg-transparent text-sm text-charcoal outline-none placeholder:text-charcoal/45 focus:ring-0"
                  />
                </div>
                <button type="submit" className="h-12 rounded-xl bg-[#d6e478] px-6 text-sm font-bold text-[#193b2e] transition hover:bg-[#e2ee9b] sm:shrink-0">
                  Find useful things
                </button>
              </form>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/60">
                <span className="inline-flex items-center gap-2"><span className="text-[#d6e478]">↗</span> Give for free</span>
                <span className="inline-flex items-center gap-2"><span className="text-[#d6e478]">↗</span> Borrow nearby</span>
                <span className="inline-flex items-center gap-2"><span className="text-[#d6e478]">↗</span> Keep good stuff in use</span>
              </div>
            </div>

            <div className="relative min-h-[320px] overflow-hidden sm:min-h-[420px] lg:min-h-[530px]">
              <img
                src="https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1400&q=85"
                alt="A refurbished wooden chair ready for its next home"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10271d]/55 via-transparent to-[#193b2e]/10 lg:bg-gradient-to-r lg:from-[#193b2e]/25 lg:via-transparent lg:to-transparent" />
              <div className="absolute left-5 top-5 flex items-center gap-3 rounded-2xl border border-white/40 bg-[#fffdf5]/95 p-3 pr-5 text-[#193b2e] shadow-xl backdrop-blur sm:left-8 sm:top-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e7edcc]">
                  <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M7 7h10l-2.5-2.5M17 17H7l2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M17 7a7 7 0 0 1 1.6 8.8M7 17a7 7 0 0 1-1.6-8.8" strokeLinecap="round" />
                  </svg>
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-[#60816a]">A better kind of marketplace</span>
                  <span className="mt-0.5 block text-sm font-bold">Made for second chances</span>
                </span>
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-8 sm:left-8 sm:right-8">
                <div className="max-w-[260px] rounded-2xl bg-[#193b2e]/90 p-4 text-white shadow-xl backdrop-blur-md">
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#d6e478]">Pass it on</p>
                  <p className="display-font mt-1 text-2xl leading-tight">Your next project starts next door.</p>
                </div>
                <Link to="/post" className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#d6e478] text-xl font-medium text-[#193b2e] transition hover:rotate-45 hover:bg-white sm:flex" aria-label="List something for reuse">
                  ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-5 py-12 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#d9ddd1] sm:py-14">
        <div className="flex items-start gap-4 sm:px-7 first:sm:pl-0">
          <span className="display-font text-3xl text-[#8baa64]">01</span>
          <div><h2 className="text-sm font-bold text-charcoal">Make room, not waste</h2><p className="mt-1 text-sm leading-6 text-charcoal/60">List what you no longer need and let it be useful again.</p></div>
        </div>
        <div className="flex items-start gap-4 sm:px-7">
          <span className="display-font text-3xl text-[#8baa64]">02</span>
          <div><h2 className="text-sm font-bold text-charcoal">Find it close by</h2><p className="mt-1 text-sm leading-6 text-charcoal/60">Discover materials and handy things in your neighbourhood.</p></div>
        </div>
        <div className="flex items-start gap-4 sm:px-7 last:sm:pr-0">
          <span className="display-font text-3xl text-[#8baa64]">03</span>
          <div><h2 className="text-sm font-bold text-charcoal">Keep good things going</h2><p className="mt-1 text-sm leading-6 text-charcoal/60">Donate, borrow, and build a more resourceful community.</p></div>
        </div>
      </section>

      <section className="border-y border-[#e4e6dc] bg-[#f0f1e8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 lg:flex-row lg:items-center lg:gap-8">
          <div className="shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5a7650]">Start exploring</p>
            <h2 className="display-font mt-1 text-2xl text-charcoal">Browse by what you need.</h2>
          </div>
          <div className="flex flex-1 flex-wrap gap-2">
            {quickCategories.map((category, index) => (
              <Link
                key={category}
                to={`/explore?category=${category}`}
                className="group inline-flex items-center gap-2 rounded-full border border-[#d6dace] bg-white/70 px-4 py-2.5 text-xs font-semibold text-charcoal/75 transition hover:border-[#496b4d] hover:bg-[#193b2e] hover:text-white"
              >
                <span className="text-[#78965d] transition group-hover:text-[#d6e478]">{['✳', '↗', '▧', '⌂', '▤'][index]}</span>
                {formatCategory(category)}
              </Link>
            ))}
            <Link to="/explore" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-[#42634a] transition hover:bg-white">
              Everything <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#648153]">Fresh from the neighbourhood</p>
            <h2 className="display-font mt-2 text-4xl tracking-[-0.03em] text-charcoal sm:text-5xl">Good finds, close by.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-charcoal/60">One person’s extra can be exactly what someone else needs.</p>
          </div>
          <Link to="/explore" className="inline-flex items-center gap-2 self-start rounded-full border border-[#d7dccf] px-5 py-3 text-sm font-bold text-[#35563e] transition hover:border-[#35563e] hover:bg-[#35563e] hover:text-white sm:self-auto">
            Browse all items <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {loading ? (
          <p className="rounded-2xl border border-[#e5e7df] bg-white/60 px-5 py-10 text-sm text-charcoal/50">Finding useful things near you…</p>
        ) : loadError ? (
          <div className="rounded-2xl border border-[#f1d3c8] bg-[#fff8f4] px-5 py-5" role="status">
            <p className="text-sm font-bold text-charcoal">The marketplace is taking a little break.</p>
            <p className="mt-1 text-sm text-charcoal/60">{loadError}</p>
            <Link to="/explore" className="mt-3 inline-flex text-sm font-bold text-[#42634a]">Explore the marketplace <span className="ml-1">→</span></Link>
          </div>
        ) : materials.length === 0 ? (
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-dashed border-[#cbd2c2] bg-white/50 px-6 py-9 sm:flex-row sm:items-center sm:px-9">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#648153]">A little space for a first</p>
              <h3 className="display-font mt-2 text-3xl text-charcoal">Be the first to pass something on.</h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-charcoal/60">A spare shelf, leftover tiles, or craft supplies could be just what a neighbour needs.</p>
            </div>
            <Link to="/post" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#193b2e] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#315a42]">List your first item <span>↗</span></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((material) => <MaterialCard key={material.id} material={material} />)}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#e6ebd7] px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute -right-14 -top-24 h-72 w-72 rounded-full border-[34px] border-white/35" />
          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#58764c]">Looking for something specific?</p>
              <h2 className="display-font mt-2 max-w-2xl text-4xl leading-tight tracking-[-0.03em] text-[#193b2e] sm:text-5xl">Ask around. It might be closer than you think.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#193b2e]/70">Post what you need and let people nearby help make your next project happen.</p>
            </div>
            <Link to="/requirements" className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#193b2e] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#315a42]">
              Post a request <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
