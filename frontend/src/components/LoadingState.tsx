export default function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-charcoal/50">
      <div className="w-8 h-8 rounded-full border-2 border-forest-300 border-t-forest-600 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
