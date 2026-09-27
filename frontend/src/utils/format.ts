import type { Category, Condition } from '../types'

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

export function formatOffer(offerType: 'FREE' | 'SET_AMOUNT', amount: number | null): string {
  if (offerType === 'FREE') return 'Free'
  return amount != null ? `₹${amount}` : 'Amount on request'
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

export const LOCATIONS = [
  'Pallavaram', 'Porur', 'Tambaram', 'Guindy', 'Chromepet', 'Velachery', 'Adyar',
]
