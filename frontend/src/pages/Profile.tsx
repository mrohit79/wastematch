import { useEffect, useState } from 'react'
import ProfileCard from '../components/ProfileCard'
import StatCard from '../components/StatCard'
import LoadingState from '../components/LoadingState'
import { profileService } from '../services/profileService'
import type { Profile as ProfileType } from '../types'

export default function Profile() {
  const [profile, setProfile] = useState<ProfileType | null>(null)

  useEffect(() => {
    profileService.get().then(setProfile)
  }, [])

  if (!profile) return <LoadingState />

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="text-2xl font-bold mb-6">Profile</h1>
      <ProfileCard profile={profile} />
      <div className="grid grid-cols-3 gap-4 mt-6">
        <StatCard label="Items Given" value={profile.itemsGiven} />
        <StatCard label="Items Received" value={profile.itemsReceived} />
        <StatCard label="Successful Exchanges" value={profile.successfulExchanges} />
      </div>
    </div>
  )
}
