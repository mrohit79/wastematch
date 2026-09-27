interface StatCardProps {
  label: string
  value: number | string
}

export default function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="rounded-xl border border-charcoal/10 bg-white px-5 py-4">
      <div className="text-2xl font-semibold text-forest-700">{value}</div>
      <div className="text-sm text-charcoal/60 mt-1">{label}</div>
    </div>
  )
}
