import type { Category, Condition, OfferType, RentalPeriod } from '../types'

export function formatCategory(category: Category): string {
  return category
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function formatCondition(condition: Condition): string {
  return condition
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function formatOffer(offerType: OfferType, amount: number | null, period: RentalPeriod | null): string {
  if (offerType === 'FREE') return 'Donate'
  if (amount == null) return 'Borrow'
  return `Borrow · ₹${amount}/${(period ?? 'DAY').toLowerCase()}`
}

export function formatRentalPeriod(period: RentalPeriod): string {
  if (period === 'HOUR') return 'hour'
  if (period === 'WEEK') return 'week'
  return 'day'
}

export function formatRentalTotal(amount: number, duration: number, quantity: number): string {
  return `₹${(amount * duration * quantity).toFixed(2)}`
}

export function resolveAssetUrl(path: string | null): string | undefined {
  if (!path) return undefined
  if (/^https?:\/\//i.test(path)) return path

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
  const apiUrl = new URL(apiBaseUrl, window.location.origin)
  return new URL(path, apiUrl.origin).toString()
}

export function timeAgo(iso: string): string {
  const date = new Date(iso)
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return date.toLocaleDateString()
}

export const CATEGORIES: Category[] = [
  'FURNITURE', 'WOOD', 'PAINT', 'CONSTRUCTION_MATERIALS', 'CARDBOARD_PACKAGING',
  'OFFICE_SUPPLIES', 'ELECTRICAL', 'HOUSEHOLD', 'STATIONERY', 'TILES', 'METAL',
  'PLASTIC', 'OTHER',
]

export const CONDITIONS: Condition[] = ['NEW', 'LIKE_NEW', 'GOOD', 'USED']