import { Plane, ArrowRight } from 'lucide-react'

function fmt(dt) {
  return new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const CABIN_BADGE = {
  economy:  { bg: 'var(--primary-lt)', color: 'var(--primary)' },
  business: { bg: '#f3e8ff', color: '#7c3aed' },
  first:    { bg: 'var(--warning-bg)', color: 'var(--warning)' },
}

export default function FlightCard({ flight, onBook, bookingLoading }) {
  const badge = CABIN_BADGE[flight.cabin] || CABIN_BADGE.economy

  return (
    <div className="card animate-fade-in" style={{ padding: '14px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

        {/* Airline logo placeholder */}
        <div style={{
          width: 38, height: 38, borderRadius: 8,
          background: 'var(--primary-lt)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Plane size={17} style={{ color: 'var(--primary)' }} />
        </div>

        {/* Airline + flight no */}
        <div style={{ minWidth: 110 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{flight.airline}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{flight.flight_number}</div>
        </div>

        {/* Route */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>{fmt(flight.departure)}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>{flight.origin}</div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minWidth: 80 }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{flight.duration_hours}h</div>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <ArrowRight size={11} style={{ color: 'var(--text-muted)' }} />
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {flight.stops === 0 ? 'Direct' : `${flight.stops} stop`}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>{fmt(flight.arrival)}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>{flight.destination}</div>
          </div>
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 160 }}>
          <span style={{ ...badge, padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>
            {flight.cabin}
          </span>
          {flight.amenities.slice(0, 2).map(a => (
            <span key={a} className="badge-blue">{a}</span>
          ))}
          {flight.refundable && <span className="badge-green">Refundable</span>}
        </div>

        {/* Price + CTA */}
        <div style={{ textAlign: 'right', minWidth: 110, flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>
            ${flight.price.toLocaleString()}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>per person</div>
          <button
            className="btn-primary"
            style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={() => onBook({ itemType: 'flight', itemId: flight.id, selectedPrice: flight.price })}
            disabled={bookingLoading}
          >
            Book
          </button>
        </div>
      </div>
    </div>
  )
}
