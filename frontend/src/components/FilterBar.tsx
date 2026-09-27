import Select from './Select'
import { CATEGORIES, CONDITIONS, LOCATIONS } from '../utils/format'
import { formatCategory, formatCondition } from '../utils/format'
import type { Category, Condition } from '../types'

export interface Filters {
  category: Category | ''
  location: string
  condition: Condition | ''
  free: '' | 'true' | 'false'
}

interface FilterBarProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <Select
        placeholder="All categories"
        value={filters.category}
        onChange={(e) => onChange({ ...filters, category: e.target.value as Category | '' })}
        options={CATEGORIES.map((c) => ({ value: c, label: formatCategory(c) }))}
      />
      <Select
        placeholder="All locations"
        value={filters.location}
        onChange={(e) => onChange({ ...filters, location: e.target.value })}
        options={LOCATIONS.map((l) => ({ value: l, label: l }))}
      />
      <Select
        placeholder="Any condition"
        value={filters.condition}
        onChange={(e) => onChange({ ...filters, condition: e.target.value as Condition | '' })}
        options={CONDITIONS.map((c) => ({ value: c, label: formatCondition(c) }))}
      />
      <Select
        placeholder="Free or amount"
        value={filters.free}
        onChange={(e) => onChange({ ...filters, free: e.target.value as Filters['free'] })}
        options={[
          { value: 'true', label: 'Free only' },
          { value: 'false', label: 'Amount only' },
        ]}
      />
    </div>
  )
}
