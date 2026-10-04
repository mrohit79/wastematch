import { useId, useState } from 'react'

interface LocationInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  placeholder?: string
}

interface ReverseGeocodeResult {
  address?: Record<string, string>
}

export default function LocationInput({ label, value, onChange, required, placeholder }: LocationInputProps) {
  const inputId = useId()
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')

  function useCurrentLocation() {
    setError('')
    if (!navigator.geolocation) {
      setError('Location is not available in this browser. Enter your locality instead.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const params = new URLSearchParams({
          format: 'jsonv2',
          lat: String(coords.latitude),
          lon: String(coords.longitude),
          zoom: '14',
          addressdetails: '1',
        })
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`)
        if (!response.ok) throw new Error('Could not look up this location.')
        const result = await response.json() as ReverseGeocodeResult
        const address = result.address ?? {}
        const locality = address.suburb || address.neighbourhood || address.city_district ||
          address.town || address.village || address.city || address.county
        if (!locality) throw new Error('No nearby locality found. Enter it manually.')
        onChange(locality)
      } catch (lookupError) {
        setError(lookupError instanceof Error ? lookupError.message : 'Could not look up this location.')
      } finally {
        setLocating(false)
      }
    }, (positionError) => {
      setError(positionError.code === positionError.PERMISSION_DENIED
        ? 'Location permission was denied. Enter your locality manually.'
        : 'Could not get your location. Enter your locality manually.')
      setLocating(false)
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 })
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-charcoal/80">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id={inputId}
          aria-label={label}
          className="min-w-0 flex-1 rounded-md border border-charcoal/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-500"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder ?? 'Enter a neighbourhood or town'}
          required={required}
          autoComplete="address-level2"
        />
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={locating}
          className="shrink-0 rounded-md border border-charcoal/20 px-3 py-2 text-sm font-medium text-charcoal hover:bg-cream disabled:opacity-60"
        >
          {locating ? 'Finding you…' : 'Use my location'}
        </button>
      </div>
      {error && <p role="status" className="text-xs text-red-700">{error}</p>}
      <p className="text-xs text-charcoal/45">Only a nearby locality is used. Your exact location is never stored or shown.</p>
    </div>
  )
}