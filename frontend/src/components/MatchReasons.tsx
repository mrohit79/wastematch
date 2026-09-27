interface MatchReasonsProps {
  materialCompatible: boolean
  quantityAvailable: boolean
  conditionSuitable: boolean
  nearby: boolean
}

const labels: Array<[keyof MatchReasonsProps, string]> = [
  ['materialCompatible', 'Material compatible'],
  ['quantityAvailable', 'Quantity available'],
  ['conditionSuitable', 'Suitable condition'],
  ['nearby', 'Nearby'],
]

export default function MatchReasons(props: MatchReasonsProps) {
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {labels.map(([key, label]) => (
        <li key={key} className={`flex items-center gap-2 ${props[key] ? 'text-charcoal/80' : 'text-charcoal/35'}`}>
          <span>{props[key] ? '✓' : '·'}</span>
          {label}
        </li>
      ))}
    </ul>
  )
}
