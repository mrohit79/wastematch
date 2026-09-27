import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { requirementService } from '../services/requirementService'
import { matchService } from '../services/matchService'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import MaterialCard from '../components/MaterialCard'
import MatchScore from '../components/MatchScore'
import MatchReasons from '../components/MatchReasons'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import { CATEGORIES, CONDITIONS, LOCATIONS, formatCategory, formatCondition } from '../utils/format'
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
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="text-2xl font-bold mb-1">Find What I Need</h1>
      <p className="text-charcoal/55 text-sm mb-8">
        Tell us what you're looking for and Smart Match will find suitable available materials.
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

          <Select
            label="Location" required placeholder="Select your locality"
            options={LOCATIONS.map((l) => ({ value: l, label: l }))}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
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

          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? 'Finding matches…' : 'Find Matches'}</Button>
        </form>

        <div>
          <h2 className="text-sm font-semibold text-charcoal/70 mb-3">Smart Match results</h2>
          {loading ? (
            <LoadingState label="Calculating matches…" />
          ) : matches === null ? (
            <EmptyState message="Submit a requirement to see Smart Match results here." />
          ) : matches.length === 0 ? (
            <EmptyState message="We couldn't find a close match yet. Try adjusting your requirement." />
          ) : (
            <div className="flex flex-col gap-4">
              {matches.map((m) => (
                <div key={m.id} className="rounded-xl border border-charcoal/10 bg-white p-4">
                  <div className="flex gap-4">
                    <div className="w-28 shrink-0">
                      <MaterialCard material={m.material} />
                    </div>
                    <div className="flex-1">
                      <MatchScore score={m.score} />
                      <div className="mt-2">
                        <MatchReasons
                          materialCompatible={m.materialCompatible}
                          quantityAvailable={m.quantityAvailable}
                          conditionSuitable={m.conditionSuitable}
                          nearby={m.nearby}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
