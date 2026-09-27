import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import MaterialCard from '../components/MaterialCard'
import MatchScore from '../components/MatchScore'
import MatchReasons from '../components/MatchReasons'
import { materialService } from '../services/materialService'
import type { Material } from '../types'

const steps = [
  { n: '01', title: 'Post', text: 'List something useful you no longer need.' },
  { n: '02', title: 'Choose', text: 'Give it away for free or set an amount.' },
  { n: '03', title: 'Connect', text: 'Find someone who needs it.' },
  { n: '04', title: 'Reuse', text: 'Complete the exchange and keep useful material in use.' },
]

export default function Home() {
  const [materials, setMaterials] = useState<Material[]>([])

  useEffect(() => {
    materialService.list().then((data) => setMaterials(data.slice(0, 6))).catch(() => setMaterials([]))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight text-charcoal">
            Don’t throw away what someone else can use.
          </h1>
          <p className="mt-5 text-charcoal/65 text-lg leading-relaxed max-w-lg">
            Have something useful sitting unused at home, in your office, shop, or workspace?
            Put it back into use. Post it on WasteMatch, give it away or set an amount, and
            connect with someone who needs it.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/post"><Button size="lg">Post Surplus</Button></Link>
            <Link to="/explore"><Button size="lg" variant="secondary">Find Materials</Button></Link>
          </div>
          <p className="mt-5 text-sm text-charcoal/45 italic">
            One person's surplus can be another person's solution.
          </p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-charcoal/10 bg-cream aspect-[4/3] grid grid-cols-2 gap-1 p-1">
          {['📦', '🪵', '🎨', '🧱'].map((emoji, i) => (
            <div key={i} className="bg-forest-50 rounded-xl flex items-center justify-center text-5xl">
              {emoji}
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-cream/60 border-y border-charcoal/10 py-16">
        <div className="max-w-6xl mx-auto px-5">
          <h2 className="text-2xl font-bold text-center mb-10">Give it a second life.</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div key={s.n} className="bg-white rounded-xl border border-charcoal/10 p-5">
                <div className="text-forest-500 font-bold text-sm">{s.n}</div>
                <h3 className="font-semibold mt-2">{s.title}</h3>
                <p className="text-sm text-charcoal/55 mt-1">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby materials */}
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Find useful materials near you.</h2>
          <Link to="/explore" className="text-sm font-medium text-forest-700 hover:underline">Explore Materials →</Link>
        </div>
        {materials.length === 0 ? (
          <p className="text-charcoal/50 text-sm">Listings will appear here once people start posting.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {materials.map((m) => <MaterialCard key={m.id} material={m} />)}
          </div>
        )}
      </section>

      {/* Smart match */}
      <section className="bg-forest-900 text-offwhite py-16">
        <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl font-bold">Match what you need.</h2>
            <p className="mt-3 text-offwhite/70 leading-relaxed max-w-md">
              Post a requirement and our Smart Match system finds the most suitable available
              materials for you — scored by material type, quantity, condition, and location.
            </p>
            <Link to="/requirements" className="inline-block mt-5">
              <Button variant="secondary" className="bg-transparent text-offwhite border-offwhite/30 hover:bg-white/10">
                Find What I Need
              </Button>
            </Link>
          </div>

          <div className="bg-offwhite text-charcoal rounded-xl p-6">
            <p className="font-semibold mb-3">Cardboard Boxes</p>
            <MatchScore score={94} />
            <div className="mt-3">
              <MatchReasons materialCompatible quantityAvailable conditionSuitable nearby />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
