interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function SearchBar({ value, onChange, placeholder = 'Search materials…' }: SearchBarProps) {
  return (
    <div className="relative flex-1">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
        </svg>
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#e1e5da] bg-[#fafbf8] py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#739169] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#e8eddd]"
      />
    </div>
  )
}
