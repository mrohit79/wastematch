import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { materialService } from '../services/materialService'
import { CATEGORIES, CONDITIONS, LOCATIONS, formatCategory, formatCondition } from '../utils/format'
import type { Category, Condition } from '../types'

export default function PostSurplus() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', category: '' as Category | '', description: '', quantity: 1, unit: 'pieces',
    condition: '' as Condition | '', location: '', pickupPreference: '', offerType: 'FREE' as 'FREE' | 'SET_AMOUNT',
    amount: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.category || !form.condition || !form.location) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      let imageUrl: string | null = null
      if (imageFile) {
        imageUrl = await materialService.uploadImage(imageFile)
      }
      const material = await materialService.create({
        name: form.name,
        category: form.category,
        description: form.description,
        quantity: Number(form.quantity),
        unit: form.unit,
        condition: form.condition,
        location: form.location,
        pickupPreference: form.pickupPreference,
        offerType: form.offerType,
        amount: form.offerType === 'SET_AMOUNT' ? Number(form.amount) : null,
        imageUrl,
      })
      navigate(`/materials/${material.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto px-5 py-12">
      <h1 className="text-2xl font-bold mb-1">Post Surplus</h1>
      <p className="text-charcoal/55 text-sm mb-6">List something useful you no longer need.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Item Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        <Select
          label="Category" required placeholder="Select a category"
          options={CATEGORIES.map((c) => ({ value: c, label: formatCategory(c) }))}
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-charcoal/80">Photo (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="text-sm" />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-charcoal/80">Description</label>
          <textarea
            className="rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-500"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Quantity" type="number" min={1} required value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
          <Input label="Unit" required placeholder="pieces, kg, sq.ft…" value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })} />
        </div>

        <Select
          label="Condition" required placeholder="Select condition"
          options={CONDITIONS.map((c) => ({ value: c, label: formatCondition(c) }))}
          value={form.condition}
          onChange={(e) => setForm({ ...form, condition: e.target.value as Condition })}
        />

        <Select
          label="Location" required placeholder="Select your locality"
          options={LOCATIONS.map((l) => ({ value: l, label: l }))}
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />

        <Input label="Pickup Preference" required placeholder="e.g. Self pickup preferred"
          value={form.pickupPreference} onChange={(e) => setForm({ ...form, pickupPreference: e.target.value })} />

        <Select
          label="Offer"
          options={[{ value: 'FREE', label: 'Give Free' }, { value: 'SET_AMOUNT', label: 'Set Amount' }]}
          value={form.offerType}
          onChange={(e) => setForm({ ...form, offerType: e.target.value as 'FREE' | 'SET_AMOUNT' })}
        />

        {form.offerType === 'SET_AMOUNT' && (
          <Input label="Amount (₹)" type="number" min={1} required value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading}>{loading ? 'Posting…' : 'Post Surplus'}</Button>
      </form>
    </div>
  )
}
