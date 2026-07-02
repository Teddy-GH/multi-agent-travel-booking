import { useState, useCallback, useEffect } from 'react'
import { Plane, Building2, Car, Loader2, AlertCircle } from 'lucide-react'
import SearchForm from '../components/SearchForm'
import FlightCard from '../components/FlightCard'
import HotelCard from '../components/HotelCard'
import CarCard from '../components/CarCard'
import PolicyModal from '../components/PolicyModal'
import ConfirmationPanel from '../components/ConfirmationPanel'
import AgentTracePanel from '../components/AgentTracePanel'
import AgentPipeline from '../components/AgentPipeline'
import { useSearch } from '../hooks/useSearch'
import { useBooking } from '../hooks/useBooking'

const TRAVELER_ID = 'USR001'

function SectionHeader({ icon: Icon, label, count, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
      <Icon size={16} style={{ color }} />
      <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{label}</span>
      <span className="badge-blue" style={{ marginLeft: 'auto' }}>{count} result{count !== 1 ? 's' : ''}</span>
    </div>
  )
}

export default function SearchPage({ onAgentStates }) {
  const { results, traces: searchTraces, loading: searchLoading, error: searchError, search } = useSearch()
  const { decision, service, traces: bookTraces, loading: bookLoading, error: bookError, book, reset } = useBooking()

  const [showPolicyModal, setShowPolicyModal] = useState(false)

  const handleSearch = useCallback((form) => {
    reset()
    search(form)
  }, [reset, search])

  const handleBook = useCallback(async ({ itemType, itemId, selectedPrice }) => {
    const traceId = results?.trace_id || 'TRX000'
    await book({ itemType, itemId, selectedPrice, travelerId: TRAVELER_ID, traceId })
  }, [book, results])

  // Auto-show modal when booking is denied, but respect user's close action
  useEffect(() => {
    if (decision && !decision.approved) {
      setShowPolicyModal(true)
    }
  }, [decision])

  const mergedTraces = [...searchTraces, ...bookTraces]
  const isLoading = searchLoading || bookLoading

  // Propagate agent states to sidebar
  useEffect(() => {
    if (!onAgentStates) return
    const appeared = []
    const seen = new Set()
    for (const t of mergedTraces) {
      if (t.agent && !seen.has(t.agent)) { appeared.push(t.agent); seen.add(t.agent) }
    }
    const PIPELINE = ['Orchestrator', 'SearchAgent', 'PolicyAgent', 'BookingAgent', 'ServiceAgent']
    const states = {}
    for (const name of PIPELINE) {
      const idx = appeared.indexOf(name)
      if (idx === -1) states[name] = 'idle'
      else if (idx === appeared.length - 1 && isLoading) states[name] = 'active'
      else states[name] = 'done'
    }
    onAgentStates(states)
  }, [mergedTraces.length, isLoading]) // eslint-disable-line

  return (
    <div className="content-area">

      {/* Search card */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 24 }}>
        <div style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>
            Find your next trip
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Search flights, hotels &amp; car rentals powered by AI agents
          </p>
        </div>
        <SearchForm onSearch={handleSearch} loading={searchLoading} />
      </div>

      {/* Agent pipeline (visible while loading or after results) */}
      <AgentPipeline traces={mergedTraces} loading={isLoading} />

      {/* Error */}
      {(searchError || bookError) && (
        <div className="card animate-fade-in" style={{
          padding: '12px 16px', marginBottom: 20,
          borderLeft: '4px solid var(--danger)',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <AlertCircle size={16} style={{ color: 'var(--danger)', flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: 'var(--danger)' }}>{searchError || bookError}</span>
        </div>
      )}

      {/* Booking loading */}
      {bookLoading && (
        <div className="card animate-fade-in" style={{
          padding: '14px 18px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12,
          borderLeft: '4px solid var(--primary)',
        }}>
          <Loader2 size={18} style={{ color: 'var(--primary)' }} className="animate-spin-slow" />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Processing booking…</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>BookingAgent + PolicyAgent validating in parallel</div>
          </div>
        </div>
      )}

      {/* Confirmation */}
      {decision?.approved && service && (
        <div style={{ marginBottom: 20 }}>
          <ConfirmationPanel decision={decision} service={service} onReset={() => { reset() }} />
        </div>
      )}

      {/* Results */}
      {results && !decision?.approved && (
        <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Flights */}
          {results.flights?.length > 0 && (
            <section>
              <SectionHeader icon={Plane} label="Flights" count={results.flights.length} color="var(--primary)" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {results.flights.map(f => (
                  <FlightCard key={f.id} flight={f} onBook={handleBook} bookingLoading={bookLoading} />
                ))}
              </div>
            </section>
          )}

          {/* Hotels */}
          {results.hotels?.length > 0 && (
            <section>
              <SectionHeader icon={Building2} label="Hotels" count={results.hotels.length} color="var(--warning)" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {results.hotels.map(h => (
                  <HotelCard key={h.id} hotel={h} onBook={handleBook} bookingLoading={bookLoading} />
                ))}
              </div>
            </section>
          )}

          {/* Cars */}
          {results.cars?.length > 0 && (
            <section>
              <SectionHeader icon={Car} label="Car Rentals" count={results.cars.length} color="var(--success)" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {results.cars.map(c => (
                  <CarCard key={c.id} car={c} onBook={handleBook} bookingLoading={bookLoading} />
                ))}
              </div>
            </section>
          )}

          {/* Empty */}
          {results.flights?.length === 0 && results.hotels?.length === 0 && results.cars?.length === 0 && (
            <div className="card" style={{ padding: '40px 20px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No results found for that destination.</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
                Try: Paris, Tokyo, London, Singapore, Bali, Sydney, Rome, Bangkok, Istanbul, Maldives, Cancun…
              </p>
            </div>
          )}
        </div>
      )}

      {/* Execution log */}
      {mergedTraces.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <AgentTracePanel traces={mergedTraces} />
        </div>
      )}

      {/* Policy modal */}
      <PolicyModal
        isOpen={showPolicyModal}
        decision={decision}
        onClose={() => setShowPolicyModal(false)}
        onOverrideRequest={(d) => {
          setShowPolicyModal(false)
          alert(`Override request sent to ${d.override_approver}`)
        }}
      />
    </div>
  )
}
