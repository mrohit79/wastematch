import { Link } from 'react-router-dom'
import type { Material } from '../types'
import { formatCategory, formatCondition, formatOffer, resolveAssetUrl } from '../utils/format'

export default function MaterialCard({ material }: { material: Material }) {
  const imageUrl = resolveAssetUrl(material.imageUrl)
  return (
    <Link
      to={`/materials/${material.id}`}
      className="group rounded-md border border-charcoal/10 bg-white overflow-hidden hover:shadow-md transition-shadow flex flex-col"
    >
      <div className="aspect-[4/3] bg-cream overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={material.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-forest-300 text-4xl">
            🌿
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-charcoal leading-snug">{material.name}</h3>
          <span className={`text-sm font-semibold whitespace-nowrap ${material.offerType === 'FREE' ? 'text-forest-600' : 'text-charcoal'}`}>
            {formatOffer(material.offerType, material.amount, material.rentalPeriod)}
          </span>
        </div>
        <p className="text-xs text-charcoal/50">{formatCategory(material.category)}</p>
        <div className="mt-auto pt-2 flex items-center justify-between text-xs text-charcoal/60">
          <span>{material.quantity} {material.unit} · {formatCondition(material.condition)}</span>
          <span>{material.location}</span>
        </div>
      </div>
    </Link>
  )
}
