import { useState, useEffect } from 'react'
import { Plane, Calendar, CheckCircle, MapPin, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const [itinerary, setItinerary] = useState(null)
  const [stats, setStats] = useState({
    totalTrips: 0,
    upcomingTrips: 0,
    completedTrips: 0,
    totalSpent: 0,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/itinerary/USR001')
        const data = await response.json()
        setItinerary(data.itineraries)

        // Calculate stats
        const now = new Date()
        let upcoming = 0
        let completed = 0
        let totalSpent = 0

        data.itineraries.forEach(trip => {
          const tripDate = new Date(trip.date)
          if (tripDate > now) {
            upcoming++
          } else {
            completed++
          }
          totalSpent += trip.total_price || 0
        })

        setStats({
          totalTrips: data.itineraries.length,
          upcomingTrips: upcoming,
          completedTrips: completed,
          totalSpent: totalSpent.toFixed(2),
        })
      } catch (error) {
        console.error('Failed to fetch itinerary:', error)
      }
    }

    fetchData()
  }, [])

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div
      style={{
        background: 'white',
        border: `2px solid ${color}20`,
        borderRadius: 10,
        padding: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}
    >
      <div
        style={{
          width: 50,
          height: 50,
          borderRadius: 10,
          background: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={24} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
          {label}
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>
          {value}
        </div>
      </div>
    </div>
  )

  return (
    <div className="content-area">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
          Welcome back, Alex! ✈️
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Here's your travel overview and upcoming trips
        </p>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
          marginBottom: 28,
        }}
      >
        <StatCard
          icon={Plane}
          label="Total Trips"
          value={stats.totalTrips}
          color="var(--primary)"
        />
        <StatCard
          icon={Calendar}
          label="Upcoming Trips"
          value={stats.upcomingTrips}
          color="var(--warning)"
        />
        <StatCard
          icon={CheckCircle}
          label="Completed Trips"
          value={stats.completedTrips}
          color="var(--success)"
        />
        <StatCard
          icon={TrendingUp}
          label="Total Spent"
          value={`$${stats.totalSpent}`}
          color="var(--danger)"
        />
      </div>

      {/* Recent Trips */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
            Recent Trips
          </h2>
        </div>

        {itinerary && itinerary.length > 0 ? (
          <div>
            {itinerary.slice(0, 5).map((trip, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px 24px',
                  borderBottom: idx < Math.min(4, itinerary.length - 1) ? '1px solid var(--border)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      background: 'var(--primary-lt)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <MapPin size={18} style={{ color: 'var(--primary)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>
                      {trip.destination || 'Trip'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(trip.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>
                    ${trip.total_price}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--success)',
                      fontWeight: 600,
                      marginTop: 2,
                    }}
                  >
                    {trip.status || 'Confirmed'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '40px 24px',
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            <Plane size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p>No trips yet. Start by searching for your next adventure!</p>
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div
        style={{
          marginTop: 28,
          background: 'linear-gradient(135deg, var(--primary-lt) 0%, rgba(232, 244, 253, 0.5) 100%)',
          border: '1px solid rgba(0, 120, 212, 0.2)',
          borderRadius: 10,
          padding: '20px',
        }}
      >
        <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)', marginBottom: 10 }}>
          💡 Travel Tips
        </h3>
        <ul
          style={{
            fontSize: 13,
            color: 'var(--text-sec)',
            lineHeight: 1.6,
            paddingLeft: 20,
          }}
        >
          <li>Book flights 2-3 months in advance for better prices</li>
          <li>Combine flights, hotels, and cars through our chat assistant</li>
          <li>Check your company travel policy before booking business trips</li>
        </ul>
      </div>
    </div>
  )
}
