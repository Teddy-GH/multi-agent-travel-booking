import { useState } from 'react'
import { Search, MapPin, Calendar, Users, Loader2 } from 'lucide-react'

const TYPES = [
  { value: 'all',    label: 'All' },
  { value: 'flight', label: 'Flights' },
  { value: 'hotel',  label: 'Hotels' },
  { value: 'car',    label: 'Cars' },
]

const POPULAR = ['Paris', 'Tokyo', 'London', 'Singapore', 'Bali', 'Sydney', 'Rome', 'Bangkok', 'Maldives', 'Cancun']

export default function SearchForm({ onSearch, loading }) {
  const [form, setForm] = useState({
    destination: '',
    origin:      '',
    checkIn:     '2026-07-15',
    checkOut:    '2026-07-21',
    passengers:  1,
    searchType:  'all',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(form)
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Type tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {TYPES.map(t => (
          <button
            type="button"
            key={t.value}
            onClick={() => set('searchType', t.value)}
            style={{
              padding: '5px 14px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all .15s',
              border: form.searchType === t.value ? '1px solid var(--primary)' : '1px solid var(--border)',
              background: form.searchType === t.value ? 'var(--primary)' : 'var(--surface)',
              color: form.searchType === t.value ? 'white' : 'var(--text-sec)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Inputs grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px', display: 'block', marginBottom: 4 }}>Destination</label>
          <div style={{ position: 'relative' }}>
            <MapPin size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input pl-10"
              placeholder="City or airport"
              value={form.destination}
              onChange={e => set('destination', e.target.value)}
              required
              style={{ paddingLeft: '2.2rem' }}
            />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px', display: 'block', marginBottom: 4 }}>Origin</label>
          <div style={{ position: 'relative' }}>
            <MapPin size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input"
              placeholder="Departure city"
              value={form.origin}
              onChange={e => set('origin', e.target.value)}
              style={{ paddingLeft: '2.2rem' }}
            />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px', display: 'block', marginBottom: 4 }}>Check-in</label>
          <div style={{ position: 'relative' }}>
            <Calendar size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="date"
              className="input"
              value={form.checkIn}
              onChange={e => set('checkIn', e.target.value)}
              style={{ paddingLeft: '2.2rem' }}
            />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px', display: 'block', marginBottom: 4 }}>Check-out</label>
          <div style={{ position: 'relative' }}>
            <Calendar size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="date"
              className="input"
              value={form.checkOut}
              onChange={e => set('checkOut', e.target.value)}
              style={{ paddingLeft: '2.2rem' }}
            />
          </div>
        </div>
        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ height: 36, padding: '0 20px', whiteSpace: 'nowrap' }}
        >
          {loading
            ? <><Loader2 size={14} className="animate-spin-slow" /> Searching…</>
            : <><Search size={14} /> Search</>
          }
        </button>
      </div>

      {/* Popular destinations chips */}
      <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Popular:</span>
        {POPULAR.map(dest => (
          <button
            type="button"
            key={dest}
            onClick={() => { set('destination', dest); onSearch({ ...form, destination: dest }) }}
            style={{
              padding: '3px 10px', borderRadius: 12,
              fontSize: 11, fontWeight: 500, cursor: 'pointer',
              border: '1px solid var(--border)',
              background: 'var(--surface)', color: 'var(--text-sec)',
              transition: 'all .15s',
            }}
            onMouseEnter={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.color = 'var(--primary)' }}
            onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-sec)' }}
          >
            {dest}
          </button>
        ))}
      </div>
    </form>
  )
}
