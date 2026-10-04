import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { requirementService } from '../services/requirementService'
import { matchService } from '../services/matchService'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import LocationInput from '../components/LocationInput'
import MatchScore from '../components/MatchScore'
import MatchReasons from '../components/MatchReasons'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import { CATEGORIES, CONDITIONS, formatCategory, formatCondition, formatOffer, resolveAssetUrl } from '../utils/format'
import type { Category, Condition, MatchResult } from '../types'

export default function Requirements() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    material: '', category: '' as Category | '', quantity: 1, unit: 'pieces',
    minimumCondition: '' as Condition | '', location: '', description: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [matches, setMatches] = useState<MatchResult[] | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    if (!form.category || !form.minimumCondition || !form.location) {
      setError('Please fill in all required fields.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const requirement = await requirementService.create({
        material: form.material,
        category: form.category,
        quantity: Number(form.quantity),
        unit: form.unit,
        minimumCondition: form.minimumCondition,
        location: form.location,
        description: form.description,
      })
      const results = await matchService.recommended(requirement.id)
      setMatches(results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not find matches. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 md:py-14">
      <p className="text-xs font-semibold uppercase text-forest-700">Ask the neighbourhood</p>
      <h1 className="display-font text-3xl sm:text-4xl mt-2">What are you looking for?</h1>
      <p className="text-charcoal/55 text-sm mt-2 mb-8">
        Share what you need. We’ll find available items that fit your material, condition, and locality.
      </p>

      <div className="grid md:grid-cols-[1fr,1.2fr] gap-10">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Material / Item" required placeholder="e.g. Cardboard Boxes"
            value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />

          <Select
            label="Category" required placeholder="Select a category"
            options={CATEGORIES.map((c) => ({ value: c, label: formatCategory(c) }))}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input label="Quantity" type="number" min={1} required value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            <Input label="Unit" required value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>

          <Select
            label="Minimum Condition" required placeholder="Select minimum condition"
            options={CONDITIONS.map((c) => ({ value: c, label: formatCondition(c) }))}
            value={form.minimumCondition}
            onChange={(e) => setForm({ ...form, minimumCondition: e.target.value as Condition })}
          />

          <LocationInput
            label="Your locality"
            required
            value={form.location}
            onChange={(location) => setForm({ ...form, location })}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-charcoal/80">Description</label>
            <textarea
              className="rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-500"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? 'Finding matches…' : 'Find available items'}</Button>
        </form>

        <div>
          <h2 className="text-lg font-semibold mb-3">Available near your locality</h2>
          {loading ? (
            <LoadingState label="Calculating matches…" />
          ) : matches === null ? (
            <EmptyState message="Submit a requirement to see Smart Match results here." />
          ) : matches.length === 0 ? (
            <EmptyState message="We couldn't find a close match yet. Try adjusting your requirement." />
          ) : (
            <div className="divide-y divide-charcoal/10 border-y border-charcoal/10">
              {matches.map((match) => {
                const imageUrl = resolveAssetUrl(match.material.imageUrl)
                return (
                  <article key={match.id} className="py-4 grid sm:grid-cols-[112px_1fr] gap-4">
                    <Link to={`/materials/${match.material.id}`} className="aspect-[4/3] sm:aspect-square bg-cream overflow-hidden">
                      {imageUrl ? <img src={imageUrl} alt={match.material.name} className="w-full h-full object-cover" /> : <span className="h-full grid place-items-center text-forest-700">WM</span>}
                    </Link>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-charcoal/50">{formatCategory(match.material.category)} · {match.material.location}</p>
                          <Link to={`/materials/${match.material.id}`} className="font-semibold text-charcoal hover:text-forest-700">{match.material.name}</Link>
                        </div>
                        <span className="text-sm font-semibold text-forest-800">{formatOffer(match.material.offerType, match.material.amount, match.material.rentalPeriod)}</span>
                      </div>
                      <p className="text-xs text-charcoal/55 mt-1">{match.material.quantity} {match.material.unit} · {formatCondition(match.material.condition)}</p>
                      <div className="mt-3 max-w-md">
                        <MatchScore score={match.score} />
                        <div className="mt-2">
                          <MatchReasons
                            materialCompatible={match.materialCompatible}
                            quantityAvailable={match.quantityAvailable}
                            conditionSuitable={match.conditionSuitable}
                            nearby={match.nearby}
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
