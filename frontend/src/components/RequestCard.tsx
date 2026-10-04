import type { RequestItem } from '../types'
import Button from './Button'
import { formatRentalPeriod, timeAgo } from '../utils/format'

interface RequestCardProps {
  request: RequestItem
  mode: 'incoming' | 'mine'
  onAccept?: (id: number) => void
  onDecline?: (id: number) => void
  onComplete?: (id: number) => void
  onReturn?: (id: number) => void
  onConfirmReturn?: (id: number) => void
}

const statusColor: Record<string, string> = {
  REQUESTED: 'text-amber-600 bg-amber-50',
  ACCEPTED: 'text-forest-600 bg-forest-50',
  DECLINED: 'text-red-600 bg-red-50',
  COMPLETED: 'text-charcoal/60 bg-cream',
  BORROWED: 'text-forest-700 bg-forest-50',
  RETURN_REQUESTED: 'text-amber-700 bg-amber-50',
  RETURNED: 'text-charcoal/60 bg-cream',
}

export default function RequestCard({ request, mode, onAccept, onDecline, onComplete, onReturn, onConfirmReturn }: RequestCardProps) {
  const rentalPeriod = request.rentalPeriod ? formatRentalPeriod(request.rentalPeriod) : 'day'

  return (
    <div className="border-b border-charcoal/10 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="min-w-0">
        <p className="font-medium text-charcoal">{request.materialName}</p>
        <p className="text-xs text-charcoal/50 mt-0.5">
          {mode === 'incoming' ? `From ${request.requesterName}` : `Lender: ${request.ownerName}`} · {request.quantity} requested · {timeAgo(request.createdAt)}
        </p>
        {request.offerType === 'BORROW' && request.rentalDuration && (
          <p className="text-xs text-charcoal/65 mt-2">
            {request.rentalDuration} {rentalPeriod}{request.rentalDuration === 1 ? '' : 's'} · Total ₹{request.totalAmount?.toFixed(2) ?? '0.00'}
            {request.dueAt && ` · Due ${new Date(request.dueAt).toLocaleString()}`}
          </p>
        )}
        <p className="text-xs text-charcoal/65 mt-2">
          {request.fulfillmentType === 'DELIVERY' ? 'Delivery' : 'Meetup'}: {request.fulfillmentDetails}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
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
        {mode === 'mine' && request.status === 'BORROWED' && (
          <Button size="sm" variant="secondary" onClick={() => onReturn?.(request.id)}>Mark returned</Button>
        )}
        {mode === 'incoming' && request.status === 'RETURN_REQUESTED' && (
          <Button size="sm" variant="secondary" onClick={() => onConfirmReturn?.(request.id)}>Confirm return</Button>
        )}
      </div>
    </div>
  )
}
