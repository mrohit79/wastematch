import { Link } from 'react-router-dom'
import type { Material } from '../types'
import { formatCategory, formatCondition, formatOffer, resolveAssetUrl } from '../utils/format'

export default function MaterialCard({ material }: { material: Material }) {
  const imageUrl = resolveAssetUrl(material.imageUrl)
  return (
    <Link
      to={`/materials/${material.id}`}
      className="group flex flex-col overflow-hidden rounded-[1.35rem] border border-[#e6e8df] bg-white shadow-[0_8px_24px_-20px_rgba(27,48,30,0.5)] transition duration-300 hover:-translate-y-1 hover:border-[#cbd4c3] hover:shadow-[0_20px_40px_-24px_rgba(27,48,30,0.3)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#edf0e6]">
        {imageUrl ? (
          <img src={imageUrl} alt={material.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_25%,#f8f6e8_0,#e5ebd9_52%,#d1ddc6_100%)] text-[#799b5e]">
            <svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1">
              <path d="M7.5 8.5 10 5h7l-2.2 3.5M16.5 15.5 14 19H7l2.2-3.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6 9a7 7 0 0 1 11-2.2M18 15a7 7 0 0 1-11 2.2" strokeLinecap="round" />
            </svg>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#31563c] shadow-sm backdrop-blur">
          {material.offerType === 'FREE' ? 'Free to a new home' : 'Available to borrow'}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-[#193b2e]/90 px-3 py-1.5 text-xs font-bold text-white shadow-sm backdrop-blur">
          {formatOffer(material.offerType, material.amount, material.rentalPeriod)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718762]">{formatCategory(material.category)}</p>
        <h3 className="mt-1.5 line-clamp-1 text-[17px] font-bold tracking-[-0.025em] text-charcoal">{material.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#edf0e8] pt-4">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-charcoal/60">
            <svg aria-hidden="true" className="shrink-0 text-[#78965d]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" strokeLinejoin="round" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span className="truncate">{material.location}</span>
          </span>
          <span className="shrink-0 text-xs font-medium text-charcoal/55">{material.quantity} {material.unit}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="rounded-full bg-[#f3f4ee] px-2.5 py-1 text-[10px] font-semibold text-charcoal/60">{formatCondition(material.condition)}</span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3d6244] transition group-hover:gap-2">
            Take a look <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
