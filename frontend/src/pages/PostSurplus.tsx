import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import LocationInput from '../components/LocationInput'
import { materialService } from '../services/materialService'
import { CATEGORIES, CONDITIONS, formatCategory, formatCondition } from '../utils/format'
import type { Category, Condition, RentalPeriod } from '../types'

export default function PostSurplus() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', category: '' as Category | '', description: '', quantity: 1, unit: 'pieces',
    condition: '' as Condition | '', location: '', pickupPreference: '', offerType: 'FREE' as 'FREE' | 'BORROW',
    rentalPeriod: 'DAY' as RentalPeriod,
    amount: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(imageFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.category || !form.condition || !form.location) {
      setError('Please fill in all required fields.')
      return
    }
    if (imageFile && !imageFile.type.startsWith('image/')) {
      setError('Choose an image file to continue.')
      return
    }
    if (imageFile && imageFile.size > 10 * 1024 * 1024) {
      setError('Images must be 10 MB or smaller.')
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
        amount: form.offerType === 'BORROW' ? Number(form.amount) : null,
        rentalPeriod: form.offerType === 'BORROW' ? form.rentalPeriod : null,
        imageUrl,
      })
      navigate(`/materials/${material.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish this listing.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 md:py-14">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-semibold uppercase text-forest-700">List an item</p>
        <h1 className="text-3xl sm:text-4xl font-semibold mt-2">Give useful things a next home.</h1>
        <p className="text-charcoal/60 text-sm mt-3">Add clear details so nearby people know what is available and how to collect it.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_0.72fr] gap-8 lg:gap-14 items-start">
        <div className="flex flex-col gap-5">
        <Input label="Item name" required maxLength={120} placeholder="e.g. Solid wood shelving" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        <Select
          label="Category" required placeholder="Select a category"
          options={CATEGORIES.map((c) => ({ value: c, label: formatCategory(c) }))}
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-charcoal/80">Description</label>
          <textarea
            className="rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-500"
            rows={4}
            maxLength={2000}
            placeholder="Mention the dimensions, material, and anything a new owner should know."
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

        <LocationInput
          label="Pickup locality"
          value={form.location}
          onChange={(location) => setForm({ ...form, location })}
          required
        />

        <Input label="Pickup notes" required maxLength={180} placeholder="e.g. Collection on weekday evenings"
          value={form.pickupPreference} onChange={(e) => setForm({ ...form, pickupPreference: e.target.value })} />

        <fieldset>
          <legend className="text-sm font-medium text-charcoal/80 mb-2">How would you like to offer it?</legend>
          <div className="grid grid-cols-2 border border-charcoal/20 rounded-md overflow-hidden">
            {[
              { value: 'FREE', label: 'Donate for free' },
              { value: 'BORROW', label: 'Offer to borrow' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={form.offerType === option.value}
                onClick={() => setForm({ ...form, offerType: option.value as 'FREE' | 'BORROW' })}
                className={`px-3 py-3 text-sm font-medium ${form.offerType === option.value ? 'bg-forest-700 text-white' : 'bg-white text-charcoal hover:bg-cream'}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        {form.offerType === 'BORROW' && (
          <>
            <Select
              label="Rate period"
              value={form.rentalPeriod}
              options={[
                { value: 'HOUR', label: 'Per hour' },
                { value: 'DAY', label: 'Per day' },
                { value: 'WEEK', label: 'Per week' },
              ]}
              onChange={(event) => setForm({ ...form, rentalPeriod: event.target.value as RentalPeriod })}
            />
            <Input label={`Rate per ${form.rentalPeriod.toLowerCase()} (₹)`} type="number" min={0.01} step={0.01} required value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <p className="text-xs text-charcoal/50">Borrowers choose how many of these time units they need. Their total is calculated before they request.</p>
          </>
        )}

        </div>

        <aside className="lg:sticky lg:top-24 flex flex-col gap-5">
          <div className="border border-charcoal/10 bg-white p-5">
            <h2 className="text-base font-semibold">Item photos</h2>
            <p className="text-xs text-charcoal/50 mt-1">One clear photo helps people decide. JPG, PNG or WebP, up to 10 MB.</p>
            <div className="mt-4 aspect-[4/3] overflow-hidden bg-cream">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview of your listing" className="w-full h-full object-cover" />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center px-5 text-charcoal/40">
                  <span className="text-3xl" aria-hidden="true">+</span>
                  <span className="text-sm mt-2">Your photo preview appears here</span>
                </div>
              )}
            </div>
            <label className="mt-4 flex cursor-pointer items-center justify-center rounded-md border border-charcoal/20 px-4 py-2.5 text-sm font-medium hover:bg-cream">
              {imageFile ? 'Change photo' : 'Choose a photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
              />
            </label>
            {imageFile && <p className="mt-2 text-xs text-charcoal/50 truncate">{imageFile.name}</p>}
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Publishing listing…' : 'Publish listing'}
          </Button>
          <p className="text-xs text-charcoal/45">Your listing is visible to people browsing the marketplace. Exact meetup or delivery details are shared only after someone requests the item.</p>
        </aside>
      </form>
    </div>
  )
}
