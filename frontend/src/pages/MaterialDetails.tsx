import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { materialService } from '../services/materialService'
import { requestService } from '../services/requestService'
import { useAuth } from '../hooks/useAuth'
import type { Material } from '../types'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import { formatCategory, formatCondition, formatOffer } from '../utils/format'

export default function MaterialDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [material, setMaterial] = useState<Material | null>(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!id) return
    materialService.getById(Number(id)).then(setMaterial).finally(() => setLoading(false))
  }, [id])

  async function handleRequest() {
    if (!user) { navigate('/login'); return }
    if (!material) return
    setRequesting(true)
    setMessage('')
    try {
      await requestService.create(material.id)
      setMessage('Request sent to the owner.')
    } catch (err: any) {
      setMessage(err.message)
    } finally {
      setRequesting(false)
    }
  }

  async function handleSave() {
    if (!user) { navigate('/login'); return }
    if (!material) return
    if (saved) {
      await materialService.unsave(material.id)
      setSaved(false)
    } else {
      await materialService.save(material.id)
      setSaved(true)
    }
  }

  if (loading) return <LoadingState />
  if (!material) return <div className="max-w-3xl mx-auto px-5 py-16 text-charcoal/55">Item not found.</div>

  const isOwner = user?.userId === material.ownerId
  const unavailable = material.status === 'UNAVAILABLE'

  return (
    <div className="max-w-4xl mx-auto px-5 py-12 grid md:grid-cols-2 gap-10">
      <div className="aspect-[4/3] rounded-xl bg-cream overflow-hidden">
        {material.imageUrl ? (
          <img src={material.imageUrl} alt={material.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-forest-300 text-6xl">🌿</div>
        )}
      </div>

      <div>
        <p className="text-xs text-charcoal/50">{formatCategory(material.category)}</p>
        <h1 className="text-2xl font-bold mt-1">{material.name}</h1>
        <p className="text-lg font-semibold text-forest-700 mt-2">{formatOffer(material.offerType, material.amount)}</p>

        <dl className="grid grid-cols-2 gap-y-2 text-sm mt-5 text-charcoal/70">
          <dt className="text-charcoal/45">Quantity</dt><dd>{material.quantity} {material.unit}</dd>
          <dt className="text-charcoal/45">Condition</dt><dd>{formatCondition(material.condition)}</dd>
          <dt className="text-charcoal/45">Location</dt><dd>{material.location}</dd>
          <dt className="text-charcoal/45">Pickup</dt><dd>{material.pickupPreference}</dd>
          <dt className="text-charcoal/45">Posted by</dt><dd>{material.ownerName}</dd>
        </dl>

        {material.description && <p className="mt-5 text-sm text-charcoal/70 leading-relaxed">{material.description}</p>}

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

        <div className="mt-7 flex gap-3">
          {unavailable ? (
            <span className="text-sm text-charcoal/50 font-medium">No longer available</span>
          ) : !isOwner ? (
            <>
              <Button onClick={handleRequest} disabled={requesting}>
                {requesting ? 'Sending…' : 'Request This Item'}
              </Button>
              <Button variant="secondary" onClick={handleSave}>{saved ? 'Saved' : 'Save Item'}</Button>
            </>
          ) : (
            <span className="text-sm text-charcoal/50">This is your listing.</span>
          )}
        </div>
        {message && <p className="mt-3 text-sm text-forest-700">{message}</p>}
      </div>
    </div>
  )
}
