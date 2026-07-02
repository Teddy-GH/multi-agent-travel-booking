import { Car, Shield } from 'lucide-react'

const TYPE_COLORS = {
  economy:   { bg: 'var(--primary-lt)', color: 'var(--primary)' },
  compact:   { bg: 'var(--primary-lt)', color: 'var(--primary)' },
  'mid-size':{ bg: 'var(--primary-lt)', color: 'var(--primary)' },
  suv:       { bg: '#f3e8ff', color: '#7c3aed' },
  luxury:    { bg: 'var(--warning-bg)', color: 'var(--warning)' },
}

export default function CarCard({ car, onBook, bookingLoading }) {
  const badge = TYPE_COLORS[car.car_type] || TYPE_COLORS.economy

  return (
    <div className="card animate-fade-in" style={{ padding: '14px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

        {/* Icon */}
        <div style={{
          width: 38, height: 38, borderRadius: 8,
          background: '#f0fdf4', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Car size={17} style={{ color: 'var(--success)' }} />
        </div>

        {/* Provider + model */}
        <div style={{ minWidth: 160 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{car.provider} – {car.model}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{car.pickup_location}</div>
        </div>

        {/* Details */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 6 }}>
            {car.rental_days} days · {car.seats} seats · {car.transmission} · {car.mileage} mileage
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <span style={{ ...badge, padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>
              {car.car_type}
            </span>
            {car.features.slice(0, 3).map(f => (
              <span key={f} className="badge-green">{f}</span>
            ))}
            {car.insurance_included && (
              <span className="badge-blue" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Shield size={9} /> Insurance
              </span>
            )}
          </div>
        </div>

        {/* Price + CTA */}
        <div style={{ textAlign: 'right', minWidth: 110, flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>
            ${car.total_cost.toLocaleString()}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>
            ${car.daily_rate}/day
          </div>
          <button
            className="btn-primary"
            style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={() => onBook({ itemType: 'car', itemId: car.id, selectedPrice: car.total_cost })}
            disabled={bookingLoading}
          >
            Book
          </button>
        </div>
      </div>
    </div>
  )
}
