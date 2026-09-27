import type { Material } from '../types'
import MaterialCard from './MaterialCard'
import EmptyState from './EmptyState'

export default function MaterialGrid({ materials }: { materials: Material[] }) {
  if (materials.length === 0) {
    return <EmptyState message="Nothing here yet. Post your first surplus item." />
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {materials.map((m) => (
        <MaterialCard key={m.id} material={m} />
      ))}
    </div>
  )
}
