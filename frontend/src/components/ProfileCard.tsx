import type { Profile } from '../types'

export default function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <div className="rounded-xl border border-charcoal/10 bg-white p-6 flex items-center gap-5">
      <div className="w-16 h-16 rounded-full bg-forest-600 text-offwhite text-2xl font-semibold flex items-center justify-center">
        {profile.name.charAt(0).toUpperCase()}
      </div>
      <div>
        <h2 className="text-lg font-semibold">{profile.name}</h2>
        <p className="text-sm text-charcoal/55">{profile.userType.replace(/_/g, ' ')} · {profile.location}</p>
        <p className="text-sm text-charcoal/40">{profile.email}</p>
      </div>
    </div>
  )
}
