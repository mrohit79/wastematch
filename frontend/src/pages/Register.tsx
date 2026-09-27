import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { LOCATIONS } from '../utils/format'
import type { UserType } from '../types'

const userTypeOptions: { value: UserType; label: string }[] = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'BUSINESS', label: 'Business' },
  { value: 'ORGANIZATION', label: 'Organization' },
  { value: 'NGO_COMMUNITY_GROUP', label: 'NGO / Community Group' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', userType: 'INDIVIDUAL' as UserType, location: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-16">
      <h1 className="text-2xl font-bold mb-1">Create your account</h1>
      <p className="text-sm text-charcoal/55 mb-6">Join WasteMatch and start reusing surplus material.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Select
          label="User Type"
          options={userTypeOptions}
          value={form.userType}
          onChange={(e) => setForm({ ...form, userType: e.target.value as UserType })}
        />
        <Select
          label="Location"
          placeholder="Select your locality"
          options={LOCATIONS.map((l) => ({ value: l, label: l }))}
          required
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Register'}</Button>
      </form>

      <p className="text-sm text-charcoal/55 mt-6">
        Already have an account? <Link to="/login" className="text-forest-700 font-medium">Login</Link>
      </p>
    </div>
  )
}
