import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import MaterialGrid from '../components/MaterialGrid'
import RequestCard from '../components/RequestCard'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import Button from '../components/Button'
import { profileService } from '../services/profileService'
import { materialService } from '../services/materialService'
import { requestService } from '../services/requestService'
import type { DashboardStats, Material, RequestItem } from '../types'

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [myListings, setMyListings] = useState<Material[]>([])
  const [incoming, setIncoming] = useState<RequestItem[]>([])
  const [myRequests, setMyRequests] = useState<RequestItem[]>([])
  const [saved, setSaved] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    setLoading(true)
    try {
      const [s, listings, inc, mine, savedItems] = await Promise.all([
        profileService.dashboardStats(),
        materialService.mine(),
        requestService.incoming(),
        requestService.mine(),
        materialService.saved(),
      ])
      setStats(s)
      setMyListings(listings)
      setIncoming(inc)
      setMyRequests(mine)
      setSaved(savedItems)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  async function handleAccept(id: number) { await requestService.accept(id); loadAll() }
  async function handleDecline(id: number) { await requestService.decline(id); loadAll() }
  async function handleComplete(id: number) { await requestService.complete(id); loadAll() }

  if (loading || !stats) return <LoadingState />

  return (
    <div className="max-w-6xl mx-auto px-5 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link to="/post"><Button size="sm">Post Surplus</Button></Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
        <StatCard label="Active Listings" value={stats.activeListings} />
        <StatCard label="Requests" value={stats.requests} />
        <StatCard label="Completed" value={stats.completed} />
        <StatCard label="Saved" value={stats.saved} />
      </div>

      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-4">My Listings</h2>
        <MaterialGrid materials={myListings} />
      </section>

      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-4">Incoming Requests</h2>
        {incoming.length === 0 ? (
          <EmptyState message="Your requests will appear here." />
        ) : (
          <div className="flex flex-col gap-3">
            {incoming.map((r) => (
              <RequestCard key={r.id} request={r} mode="incoming"
                onAccept={handleAccept} onDecline={handleDecline} onComplete={handleComplete} />
            ))}
          </div>
        )}
      </section>

      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-4">My Requests</h2>
        {myRequests.length === 0 ? (
          <EmptyState message="Your requests will appear here." />
        ) : (
          <div className="flex flex-col gap-3">
            {myRequests.map((r) => <RequestCard key={r.id} request={r} mode="mine" />)}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Saved Items</h2>
        {saved.length === 0 ? (
          <EmptyState message="Save materials you may want later." />
        ) : (
          <MaterialGrid materials={saved} />
        )}
      </section>
    </div>
  )
}
