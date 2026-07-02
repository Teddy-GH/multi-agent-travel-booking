import { Building2, Star, MapPin } from 'lucide-react'

const ROOM_LABELS = {
  standard:     'Standard',
  superior:     'Superior',
  deluxe_suite: 'Deluxe Suite',
  suite:        'Suite',
  penthouse:    'Penthouse',
}

function Stars({ rating }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={11}
          style={{
            fill: i < Math.round(rating) ? '#f59e0b' : 'none',
            color: i < Math.round(rating) ? '#f59e0b' : '#d1d5db',
          }}
        />
      ))}
    </span>
  )
}

export default function HotelCard({ hotel, onBook, bookingLoading }) {
  return (
    <div className="card animate-fade-in" style={{ padding: '14px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

        {/* Icon */}
        <div style={{
          width: 38, height: 38, borderRadius: 8,
          background: 'var(--warning-bg)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Building2 size={17} style={{ color: 'var(--warning)' }} />
        </div>

        {/* Name + chain */}
        <div style={{ minWidth: 160 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{hotel.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{hotel.chain}</div>
        </div>

        {/* Location + rating */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
            <MapPin size={11} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: 11, color: 'var(--text-sec)' }}>{hotel.city}, {hotel.country}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Stars rating={hotel.rating} />
            <span style={{ fontSize: 11, color: 'var(--text-sec)', fontWeight: 600 }}>{hotel.rating}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>· {hotel.review_count?.toLocaleString()} reviews</span>
          </div>
        </div>

        {/* Room type + amenities */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 200 }}>
          <span className="badge-amber">{ROOM_LABELS[hotel.room_type] || hotel.room_type}</span>
          {hotel.amenities.slice(0, 2).map(a => (
            <span key={a} className="badge-amber">{a}</span>
          ))}
          {hotel.breakfast_included && <span className="badge-green">Breakfast</span>}
          {hotel.refundable && <span className="badge-green">Refundable</span>}
        </div>

        {/* Price + CTA */}
        <div style={{ textAlign: 'right', minWidth: 120, flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>
            ${hotel.total_price.toLocaleString()}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>
            ${hotel.price_per_night}/night · {hotel.nights}n
          </div>
          <button
            className="btn-primary"
            style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={() => onBook({ itemType: 'hotel', itemId: hotel.id, selectedPrice: hotel.total_price })}
            disabled={bookingLoading}
          >
            Book
          </button>
        </div>
      </div>
    </div>
  )
}
