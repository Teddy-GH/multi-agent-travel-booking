import { useState } from 'react'
import { bookTravel } from '../api/client'

export function useBooking() {
  const [decision, setDecision]     = useState(null)
  const [service,  setService]      = useState(null)
  const [traces,   setTraces]       = useState([])
  const [loading,  setLoading]      = useState(false)
  const [error,    setError]        = useState(null)

  const book = async ({ itemType, itemId, selectedPrice, travelerId, traceId }) => {
    setLoading(true)
    setError(null)
    setDecision(null)
    setService(null)
    try {
      const { data } = await bookTravel({
        trace_id:       traceId,
        traveler_id:    travelerId,
        item_type:      itemType,
        item_id:        itemId,
        selected_price: selectedPrice,
        currency:       'USD',
      })
      setDecision(data.decision)
      setService(data.service || null)
      setTraces(data.traces || [])
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setDecision(null); setService(null); setTraces([]) }

  return { decision, service, traces, loading, error, book, reset }
}
