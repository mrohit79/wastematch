export default function MatchScore({ score }: { score: number }) {
  const color = score >= 80 ? 'text-forest-600' : score >= 60 ? 'text-amber-600' : 'text-charcoal/50'
  return (
    <div className={`text-2xl font-bold ${color}`}>
      {score}% <span className="text-sm font-medium text-charcoal/50">Match</span>
    </div>
  )
}
