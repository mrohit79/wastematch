import { useEffect, useRef, useState } from 'react'
import { notificationService } from '../services/notificationService'
import type { NotificationItem } from '../types'
import { timeAgo } from '../utils/format'

export default function NotificationMenu() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unread, setUnread] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  async function refresh() {
    try {
      const [list, count] = await Promise.all([
        notificationService.list(),
        notificationService.unreadCount(),
      ])
      setItems(list)
      setUnread(count)
    } catch {
      // silently ignore; navbar shouldn't break the page
    }
  }

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function handleMarkRead(id: number) {
    await notificationService.markAsRead(id)
    refresh()
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative text-charcoal/70 hover:text-charcoal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.73 21a2 2 0 01-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-forest-600 text-offwhite text-[10px] font-semibold rounded-full w-4 h-4 flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] max-h-96 overflow-y-auto rounded-md border border-charcoal/10 bg-white shadow-lg">
          {items.length === 0 ? (
            <div className="p-4 text-sm text-charcoal/50">No notifications yet.</div>
          ) : (
            items.map((n) => (
              <button
                key={n.id}
                onClick={() => handleMarkRead(n.id)}
                className={`w-full text-left px-4 py-3 border-b border-charcoal/5 hover:bg-cream ${!n.isRead ? 'bg-forest-50' : ''}`}
              >
                <p className="text-sm text-charcoal/90">{n.message}</p>
                <p className="text-xs text-charcoal/40 mt-1">{timeAgo(n.createdAt)}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
