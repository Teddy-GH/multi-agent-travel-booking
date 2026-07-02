import { CheckCircle2, Mail, MapPin, RefreshCcw, AlertCircle } from 'lucide-react'

export default function ConfirmationPanel({ decision, service, onReset }) {
  if (!decision?.approved || !service) return null

  return (
    <div className="card animate-slide-up" style={{
      padding: '20px 24px',
      borderLeft: '4px solid var(--success)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div style={{
          width: 40, height: 40, borderRadius: '50%',
          background: 'var(--success-bg)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
        </div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Booking Confirmed</h3>
          <p style={{ fontSize: 12, color: 'var(--success)' }}>Your trip has been booked successfully</p>
        </div>
      </div>

      {/* Details grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Booking ID',  value: decision.booking_id, mono: true },
          { label: 'Total Cost',  value: `${decision.currency} ${decision.confirmed_price?.toLocaleString()}` },
          { label: 'Type',        value: decision.item_type, capitalize: true },
          { label: 'Reference',   value: decision.item_id, mono: true },
        ].map(item => (
          <div key={item.label} style={{
            background: 'var(--bg)', borderRadius: 'var(--r)',
            border: '1px solid var(--border-light)', padding: '10px 14px',
          }}>
            <div className="section-label" style={{ marginBottom: 4 }}>{item.label}</div>
            <div style={{
              fontWeight: 700, fontSize: 13, color: 'var(--primary)',
              textTransform: item.capitalize ? 'capitalize' : 'none',
              fontFamily: item.mono ? 'monospace' : 'inherit',
            }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Price changed */}
      {decision.price_changed && (
        <div style={{
          background: 'var(--warning-bg)', border: '1px solid #f5d78e',
          borderRadius: 'var(--r)', padding: '10px 14px',
          display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12,
        }}>
          <AlertCircle size={14} style={{ color: 'var(--warning)', flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: 'var(--warning)' }}>
            Price updated from <strong>${decision.original_price}</strong> → <strong>${decision.new_price}</strong>
          </span>
        </div>
      )}

      {/* Itinerary & email */}
      {service.itinerary && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          background: 'var(--bg)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--r)', padding: '10px 14px', marginBottom: 8,
        }}>
          <MapPin size={13} style={{ color: 'var(--primary)', marginTop: 2 }} />
          <div>
            <div className="section-label" style={{ marginBottom: 2 }}>Itinerary Entry</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{service.itinerary.summary}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{service.itinerary.itinerary_id}</div>
          </div>
        </div>
      )}
      {service.email && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          background: 'var(--bg)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--r)', padding: '10px 14px', marginBottom: 16,
        }}>
          <Mail size={13} style={{ color: 'var(--success)', marginTop: 2 }} />
          <div>
            <div className="section-label" style={{ marginBottom: 2 }}>Confirmation Email</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
              Sent to <strong>{service.email.email}</strong>
            </div>
            <span className="badge-green" style={{ marginTop: 4 }}>{service.email.status}</span>
          </div>
        </div>
      )}

      <button className="btn-secondary" onClick={onReset} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <RefreshCcw size={13} /> Search Again
      </button>
    </div>
  )
}
