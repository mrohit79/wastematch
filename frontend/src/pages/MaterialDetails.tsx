import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { materialService } from '../services/materialService'
import { requestService } from '../services/requestService'
import { useAuth } from '../hooks/useAuth'
import type { FulfillmentType, Material } from '../types'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import { formatCategory, formatCondition, formatOffer, formatRentalPeriod, formatRentalTotal, resolveAssetUrl } from '../utils/format'

export default function MaterialDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [material, setMaterial] = useState<Material | null>(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [message, setMessage] = useState('')
  const [pageError, setPageError] = useState('')
  const [requestForm, setRequestForm] = useState({
    quantity: 1,
    rentalDuration: 1,
    fulfillmentType: 'MEETUP' as FulfillmentType,
    fulfillmentDetails: '',
  })

  useEffect(() => {
    if (!id) return
    materialService.getById(Number(id))
      .then(setMaterial)
      .catch((error: Error) => setPageError(error.message))
      .finally(() => setLoading(false))
  }, [id])

  async function handleRequest() {
    if (!user) { navigate('/login'); return }
    if (!material) return
    if (!requestForm.fulfillmentDetails.trim()) {
      setMessage(requestForm.fulfillmentType === 'DELIVERY'
        ? 'Add a delivery address or delivery instructions.'
        : 'Suggest a meeting place for the exchange.')
      return
    }
    setRequesting(true)
    setMessage('')
    try {
      await requestService.create({
        materialId: material.id,
        quantity: requestForm.quantity,
        ...(material.offerType === 'BORROW' ? { rentalDuration: requestForm.rentalDuration } : {}),
        fulfillmentType: requestForm.fulfillmentType,
        fulfillmentDetails: requestForm.fulfillmentDetails.trim(),
      })
      setMessage(material.offerType === 'FREE'
        ? 'Donation request sent. The owner will be notified.'
        : 'Borrow request sent. The owner will be notified.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not send your request.')
    } finally {
      setRequesting(false)
    }
  }

  async function handleSave() {
    if (!user) { navigate('/login'); return }
    if (!material) return
    try {
      if (saved) {
        await materialService.unsave(material.id)
        setSaved(false)
      } else {
        await materialService.save(material.id)
        setSaved(true)
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update your saved items.')
    }
  }

  if (loading) return <LoadingState />
  if (!material) return <div className="max-w-3xl mx-auto px-5 py-16 text-charcoal/55">{pageError || 'Item not found.'}</div>

  const isOwner = user?.userId === material.ownerId
  const unavailable = material.status === 'UNAVAILABLE'
  const imageUrl = resolveAssetUrl(material.imageUrl)
  const requestSent = message.startsWith('Donation request sent') || message.startsWith('Borrow request sent')

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 md:py-14">
      <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-14 items-start">
      <div className="aspect-[4/3] bg-cream overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={material.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-forest-300 text-6xl">WM</div>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase text-forest-700">{formatCategory(material.category)}</p>
        <h1 className="text-3xl sm:text-4xl font-semibold mt-2">{material.name}</h1>
        <p className="text-2xl font-semibold text-forest-700 mt-3">{formatOffer(material.offerType, material.amount, material.rentalPeriod)}</p>

        <dl className="grid grid-cols-[auto_1fr] gap-x-7 gap-y-3 text-sm mt-7 text-charcoal/70 border-y border-charcoal/10 py-5">
          <dt className="text-charcoal/45">Quantity</dt><dd>{material.quantity} {material.unit}</dd>
          <dt className="text-charcoal/45">Condition</dt><dd>{formatCondition(material.condition)}</dd>
          <dt className="text-charcoal/45">Location</dt><dd>{material.location}</dd>
          <dt className="text-charcoal/45">Pickup</dt><dd>{material.pickupPreference}</dd>
          <dt className="text-charcoal/45">Posted by</dt><dd>{material.ownerName}</dd>
        </dl>

        {material.description && <p className="mt-5 text-sm text-charcoal/70 leading-relaxed whitespace-pre-line">{material.description}</p>}

        {material.possibleUses.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold mb-2">Possible Uses</h3>
            <ul className="flex flex-wrap gap-2">
              {material.possibleUses.map((use) => (
                <li key={use} className="text-xs bg-cream px-2.5 py-1 rounded-full text-charcoal/70">{use}</li>
              ))}
            </ul>
          </div>
        )}

        <section className="mt-8 border-t border-charcoal/10 pt-6">
          {unavailable ? (
            <p className="text-sm text-charcoal/55 font-medium">This item is no longer available.</p>
          ) : isOwner ? (
            <p className="text-sm text-charcoal/55">This is your listing. Borrow and donation requests appear in your dashboard.</p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-lg font-semibold">{material.offerType === 'FREE' ? 'Request this donation' : 'Request to borrow'}</h2>
                <Button variant="secondary" size="sm" onClick={handleSave}>{saved ? 'Saved' : 'Save item'}</Button>
              </div>
              <div className="flex flex-col gap-4">
                {material.offerType === 'BORROW' && (
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-charcoal/80">
                    Borrow for ({formatRentalPeriod(material.rentalPeriod ?? 'DAY')}{requestForm.rentalDuration === 1 ? '' : 's'})
                    <input
                      type="number"
                      min={1}
                      max={365}
                      required
                      value={requestForm.rentalDuration}
                      onChange={(event) => setRequestForm({ ...requestForm, rentalDuration: Number(event.target.value) })}
                      className="rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300"
                    />
                  </label>
                )}
                <label className="flex flex-col gap-1.5 text-sm font-medium text-charcoal/80">
                  Quantity ({material.unit})
                  <input
                    type="number"
                    min={1}
                    max={material.quantity}
                    required
                    value={requestForm.quantity}
                    onChange={(event) => setRequestForm({ ...requestForm, quantity: Number(event.target.value) })}
                    className="rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300"
                  />
                  <span className="text-xs font-normal text-charcoal/45">{material.quantity} {material.unit} available</span>
                </label>
                <fieldset>
                  <legend className="text-sm font-medium text-charcoal/80 mb-2">How would you like to receive it?</legend>
                  <div className="grid grid-cols-2 border border-charcoal/20 rounded-md overflow-hidden">
                    {(['MEETUP', 'DELIVERY'] as FulfillmentType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={requestForm.fulfillmentType === type}
                        onClick={() => setRequestForm({ ...requestForm, fulfillmentType: type })}
                        className={`px-3 py-2.5 text-sm font-medium ${requestForm.fulfillmentType === type ? 'bg-forest-700 text-white' : 'bg-white text-charcoal hover:bg-cream'}`}
                      >
                        {type === 'MEETUP' ? 'Meet at a point' : 'Arrange delivery'}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="flex flex-col gap-1.5 text-sm font-medium text-charcoal/80">
                  {requestForm.fulfillmentType === 'MEETUP' ? 'Suggested meeting point' : 'Delivery address and instructions'}
                  <textarea
                    rows={3}
                    maxLength={500}
                    required
                    value={requestForm.fulfillmentDetails}
                    onChange={(event) => setRequestForm({ ...requestForm, fulfillmentDetails: event.target.value })}
                    placeholder={requestForm.fulfillmentType === 'MEETUP'
                      ? 'For example, a public place in your neighbourhood'
                      : 'Share the address and any delivery details with the lender'}
                    className="rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300"
                  />
                  <span className="text-xs font-normal text-charcoal/45">Only you and the lender can see these details.</span>
                </label>
                {material.offerType === 'BORROW' && (
                  <p className="border-l-2 border-forest-500 bg-forest-50 px-3 py-2 text-sm text-forest-900">
                    Estimated total: {formatRentalTotal(material.amount ?? 0, requestForm.rentalDuration, requestForm.quantity)}
                    <span className="block mt-1 text-xs text-charcoal/60">Payment is arranged directly with the lender. The due date starts when they accept.</span>
                  </p>
                )}
                <Button onClick={handleRequest} disabled={requesting || requestForm.quantity < 1 || requestForm.quantity > material.quantity || requestForm.rentalDuration < 1 || requestForm.rentalDuration > 365}>
                  {requesting ? 'Sending request…' : material.offerType === 'FREE' ? 'Send donation request' : 'Request to borrow'}
                </Button>
              </div>
            </>
          )}
          {message && <p role="status" className={`mt-3 text-sm ${requestSent ? 'text-forest-700' : 'text-red-700'}`}>{message}</p>}
        </section>
      </div>
      </div>
    </div>
  )
}
