import { useEffect, useState } from 'react'
import { MapPin, Mail, Loader2, Plane, Building2, Car } from 'lucide-react'
import { getItinerary, getNotifications } from '../api/client'

const TRAVELER_ID = 'USR001'

const TYPE_META = {
  flight: { icon: Plane,     bg: 'var(--primary-lt)', color: 'var(--primary)' },
  hotel:  { icon: Building2, bg: 'var(--warning-bg)', color: 'var(--warning)' },
  car:    { icon: Car,       bg: '#f0fdf4',           color: 'var(--success)' },
}

export default function ItineraryPage() {
  const [entries, setEntries]   = useState([])
  const [notifs,  setNotifs]    = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([getItinerary(TRAVELER_ID), getNotifications(TRAVELER_ID)])
      .then(([itin, notifRes]) => {
        setEntries(itin.data.itineraries || [])
        setNotifs(notifRes.data.notifications || [])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="content-area">

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
          <Loader2 size={24} style={{ color: 'var(--primary)' }} className="animate-spin-slow" />
        </div>
      ) : entries.length === 0 ? (
        <div className="card" style={{ padding: '48px 20px', textAlign: 'center' }}>
          <MapPin size={36} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>No trips booked yet.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
            Search and book a trip to see it here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 28 }}>
          {entries.map((e, i) => {
            const meta = TYPE_META[e.item_type] || TYPE_META.flight
            const TypeIcon = meta.icon
            return (
              <div key={e.itinerary_id || i} className="card animate-fade-in" style={{ padding: '14px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 8, flexShrink: 0,
                    background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <TypeIcon size={17} style={{ color: meta.color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 4 }}>
                      {e.item_summary}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="badge-green">Confirmed</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {e.booking_id}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
                      {e.currency} {e.confirmed_price?.toLocaleString()}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      {new Date(e.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Email notifications */}
      {notifs.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Mail size={15} style={{ color: 'var(--primary)' }} />
            <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>
              Simulated Email Confirmations
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifs.map((n, i) => (
              <div key={n.notification_id || i} className="card" style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{n.subject}</span>
                  <span className="badge-blue">simulated</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>To: {n.to}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  {new Date(n.sent_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
