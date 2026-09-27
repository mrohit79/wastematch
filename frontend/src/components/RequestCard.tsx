import type { RequestItem } from '../types'
import Button from './Button'
import { timeAgo } from '../utils/format'

interface RequestCardProps {
  request: RequestItem
  mode: 'incoming' | 'mine'
  onAccept?: (id: number) => void
  onDecline?: (id: number) => void
  onComplete?: (id: number) => void
}

const statusColor: Record<string, string> = {
  REQUESTED: 'text-amber-600 bg-amber-50',
  ACCEPTED: 'text-forest-600 bg-forest-50',
  DECLINED: 'text-red-600 bg-red-50',
  COMPLETED: 'text-charcoal/60 bg-cream',
}

export default function RequestCard({ request, mode, onAccept, onDecline, onComplete }: RequestCardProps) {
  return (
    <div className="rounded-xl border border-charcoal/10 bg-white p-4 flex items-center justify-between gap-4">
      <div>
        <p className="font-medium text-charcoal">{request.materialName}</p>
        <p className="text-xs text-charcoal/50 mt-0.5">
          {mode === 'incoming' ? `From ${request.requesterName}` : `Owner: ${request.ownerName}`} · {request.quantity} requested · {timeAgo(request.createdAt)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColor[request.status]}`}>
          {request.status}
        </span>
        {mode === 'incoming' && request.status === 'REQUESTED' && (
          <>
            <Button size="sm" onClick={() => onAccept?.(request.id)}>Accept</Button>
            <Button size="sm" variant="danger" onClick={() => onDecline?.(request.id)}>Decline</Button>
          </>
        )}
        {mode === 'incoming' && request.status === 'ACCEPTED' && (
          <Button size="sm" variant="secondary" onClick={() => onComplete?.(request.id)}>Mark Completed</Button>
        )}
      </div>
    </div>
  )
}
