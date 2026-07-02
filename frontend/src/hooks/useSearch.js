import { useState } from 'react'
import { searchTravel } from '../api/client'

export function useSearch() {
  const [results, setResults]   = useState(null)
  const [traces,  setTraces]    = useState([])
  const [loading, setLoading]   = useState(false)
  const [error,   setError]     = useState(null)

  const search = async (form) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await searchTravel({
        destination_city: form.destination,
        origin_city:      form.origin || '',
        check_in:         form.checkIn || null,
        check_out:        form.checkOut || null,
        passengers:       Number(form.passengers) || 1,
        search_type:      form.searchType || 'all',
      })
      setResults(data.result)
      setTraces(data.traces || [])
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  return { results, traces, loading, error, search }
}
