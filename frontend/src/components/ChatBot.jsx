import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send } from 'lucide-react'

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: 'Hi! 👋 I can help you book flights, hotels, and cars. Just tell me where you want to go! For example: "Book me a flight from New York to Paris"' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentResults, setCurrentResults] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const extractCities = (text) => {
    const text_lower = text.toLowerCase()
    
    const cityMap = {
      'new york': 'New York', 'ny': 'New York', 'jfk': 'New York',
      'dubai': 'Dubai', 'dxb': 'Dubai',
      'paris': 'Paris', 'cdg': 'Paris',
      'london': 'London', 'lhr': 'London',
      'tokyo': 'Tokyo', 'nrt': 'Tokyo',
      'singapore': 'Singapore', 'sin': 'Singapore',
      'bali': 'Bali',
      'sydney': 'Sydney', 'syd': 'Sydney',
      'rome': 'Rome', 'fco': 'Rome',
      'bangkok': 'Bangkok', 'bkk': 'Bangkok',
      'istanbul': 'Istanbul', 'ist': 'Istanbul',
      'maldives': 'Maldives', 'male': 'Maldives',
      'cancun': 'Cancun', 'playa': 'Cancun',
    }

    let origin = null
    let destination = null

    const fromToMatch = text_lower.match(/from\s+(\w+(?:\s+\w+)?)\s+to\s+(\w+(?:\s+\w+)?)/i)
    if (fromToMatch) {
      const from = fromToMatch[1].trim()
      const to = fromToMatch[2].trim()
      origin = Object.keys(cityMap).find(k => from.includes(k)) ? cityMap[Object.keys(cityMap).find(k => from.includes(k))] : null
      destination = Object.keys(cityMap).find(k => to.includes(k)) ? cityMap[Object.keys(cityMap).find(k => to.includes(k))] : null
    }

    if (!destination) {
      for (const [key, city] of Object.entries(cityMap)) {
        if (text_lower.includes(key)) {
          destination = city
          break
        }
      }
    }

    return { origin, destination }
  }

  const handleBook = async (itemType, itemId, itemPrice) => {
    setLoading(true)
    try {
      const bookResponse = await fetch('http://localhost:8000/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_type: itemType,
          item_id: itemId,
          selected_price: itemPrice,
          traveler_id: 'USR001',
          trace_id: currentResults?.trace_id || 'TRX000'
        })
      })

      if (!bookResponse.ok) throw new Error('Booking failed')
      const bookData = await bookResponse.json()
      
      // Note: /api/book returns {decision, service, traces} directly, not wrapped in "result"
      const decision = bookData.decision
      const service = bookData.service

      console.log('Full book response:', bookData)
      console.log('Decision object:', decision)
      console.log('Policy violations:', decision?.policy_violations)

      if (decision?.approved && service) {
        // Approved - show formatted confirmation
        const botMsg = {
          id: Date.now() + 1,
          type: 'bot',
          components: [{
            type: 'confirmation',
            data: {
              bookingId: decision.booking_id,
              itemType: itemType,
              itemId: decision.item_id,
              price: decision.confirmed_price,
              currency: decision.currency,
              priceChanged: decision.price_changed,
              originalPrice: decision.original_price,
              newPrice: decision.new_price,
              itineraryId: service.itinerary?.itinerary_id,
              itinerarySummary: service.itinerary?.summary
            }
          }]
        }
        setMessages(prev => [...prev, botMsg])
      } else {
        // Denied - show reason and violations
        const reason = decision?.denial_reason || 'Policy violation detected'
        const violations = decision?.policy_violations || []
        
        console.log('Violations array:', violations)
        console.log('Full decision object:', JSON.stringify(decision, null, 2))
        
        let violationText = ''
        if (Array.isArray(violations) && violations.length > 0) {
          violationText = '\n\nViolations:\n' + violations.map(v => `• ${v}`).join('\n')
        } else {
          console.warn('No violations found in decision object')
        }
        
        const resultMsg = `❌ **Booking Denied**\n\nReason: ${reason}${violationText}\n\nPlease contact your manager for override.`
        const botMsg = {
          id: Date.now() + 1,
          type: 'bot',
          text: resultMsg
        }
        setMessages(prev => [...prev, botMsg])
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: '❌ Booking error: ' + error.message
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const BookingButton = ({ label, itemType, itemId, price }) => (
    <button
      onClick={() => handleBook(itemType, itemId, price)}
      disabled={loading}
      style={{
        background: 'var(--primary)',
        color: 'white',
        border: 'none',
        borderRadius: 6,
        padding: '6px 12px',
        fontSize: 12,
        fontWeight: 600,
        cursor: loading ? 'not-allowed' : 'pointer',
        opacity: loading ? 0.6 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      📅 Book
    </button>
  )

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = { id: Date.now(), type: 'user', text: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const { origin, destination } = extractCities(input)

      if (!destination) {
        const errMsg = {
          id: Date.now() + 1,
          type: 'bot',
          text: '🤔 I didn\'t understand the destination. Try: "Book me a flight to Paris" or "I want to go from New York to Dubai"'
        }
        setMessages(prev => [...prev, errMsg])
        setLoading(false)
        return
      }

      const searchResponse = await fetch('http://localhost:8000/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin_city: origin || '',
          destination_city: destination,
          check_in: null,
          check_out: null,
          passengers: 1,
          search_type: 'all'
        })
      })

      if (!searchResponse.ok) throw new Error('Search failed')
      const searchData = await searchResponse.json()
      const results = searchData.result

      setCurrentResults(results)

      const resultMsg = {
        id: Date.now() + 1,
        type: 'bot',
        components: [
          {
            type: 'section',
            title: `✈️ Flights to ${destination}`,
            items: results.flights?.slice(0, 2).map(f => ({
              type: 'flight',
              data: f
            })) || []
          },
          {
            type: 'section',
            title: `🏨 Hotels in ${destination}`,
            items: results.hotels?.slice(0, 2).map(h => ({
              type: 'hotel',
              data: h
            })) || []
          },
          {
            type: 'section',
            title: `🚗 Car Rentals`,
            items: results.cars?.slice(0, 2).map(c => ({
              type: 'car',
              data: c
            })) || []
          }
        ]
      }
      setMessages(prev => [...prev, resultMsg])
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: '❌ Error: ' + (error.message || 'Could not process your request.')
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const renderMessage = (msg) => {
    if (msg.type === 'user') {
      return (
        <div
          style={{
            maxWidth: '75%',
            padding: '10px 14px',
            borderRadius: 10,
            background: 'var(--primary)',
            color: 'white',
            fontSize: 13,
            lineHeight: 1.4,
            wordWrap: 'break-word',
          }}
        >
          {msg.text}
        </div>
      )
    }

    // Confirmation component
    if (msg.components?.length === 1 && msg.components[0].type === 'confirmation') {
      const data = msg.components[0].data
      return (
        <div style={{
          maxWidth: '85%',
          borderLeft: '4px solid var(--success)',
          borderRadius: 8,
          padding: '12px 14px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ fontSize: 20 }}>✅</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>Booking Confirmed!</div>
              <div style={{ fontSize: 11, color: 'var(--success)' }}>Your trip has been booked successfully</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11 }}>
            <div style={{ background: 'var(--bg)', padding: '8px', borderRadius: 6 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 2 }}>Booking ID</div>
              <div style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace' }}>{data.bookingId}</div>
            </div>
            <div style={{ background: 'var(--bg)', padding: '8px', borderRadius: 6 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 2 }}>Total Cost</div>
              <div style={{ fontWeight: 700, color: 'var(--text)' }}>${data.price?.toLocaleString()}</div>
            </div>
            <div style={{ background: 'var(--bg)', padding: '8px', borderRadius: 6 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 2 }}>Type</div>
              <div style={{ fontWeight: 700, color: 'var(--text)', textTransform: 'capitalize' }}>{data.itemType}</div>
            </div>
            <div style={{ background: 'var(--bg)', padding: '8px', borderRadius: 6 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 2 }}>Reference</div>
              <div style={{ fontWeight: 700, color: 'var(--text)', fontFamily: 'monospace' }}>{data.itemId}</div>
            </div>
          </div>
          {data.priceChanged && (
            <div style={{
              background: 'var(--warning-bg)',
              border: '1px solid #f5d78e',
              borderRadius: 6,
              padding: '8px 10px',
              marginTop: 8,
              fontSize: 11,
            }}>
              <strong>⚠️ Price updated:</strong> ${data.originalPrice} → ${data.newPrice}
            </div>
          )}
          {data.itinerarySummary && (
            <div style={{
              background: 'var(--bg)',
              borderRadius: 6,
              padding: '8px 10px',
              marginTop: 8,
              fontSize: 11,
            }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 2 }}>📍 Itinerary</div>
              <div style={{ color: 'var(--text)' }}>{data.itinerarySummary}</div>
              <div style={{ fontSize: 9, fontFamily: 'monospace', color: 'var(--text-muted)', marginTop: 4 }}>ID: {data.itineraryId}</div>
            </div>
          )}
        </div>
      )
    }

    if (msg.components) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: '85%' }}>
          {msg.components.map((section, idx) => (
            section.items.length > 0 && (
              <div key={idx}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
                  {section.title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {section.items.map((item, i) => {
                    const data = item.data
                    if (item.type === 'flight') {
                      return (
                        <div
                          key={i}
                          style={{
                            padding: '10px 12px',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            fontSize: 12,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                              {data.airline} - ${data.price}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                              {data.departure?.split('T')[1]?.slice(0, 5)} → {data.arrival?.split('T')[1]?.slice(0, 5)} ({data.cabin})
                            </div>
                          </div>
                          <BookingButton itemType="flight" itemId={data.id} price={data.price} />
                        </div>
                      )
                    }
                    if (item.type === 'hotel') {
                      return (
                        <div
                          key={i}
                          style={{
                            padding: '10px 12px',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            fontSize: 12,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                              {data.name} - ${data.price_per_night}/night
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                              ⭐ {data.rating} ({data.review_count} reviews)
                            </div>
                          </div>
                          <BookingButton itemType="hotel" itemId={data.id} price={data.price_per_night} />
                        </div>
                      )
                    }
                    if (item.type === 'car') {
                      return (
                        <div
                          key={i}
                          style={{
                            padding: '10px 12px',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            fontSize: 12,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                              {data.provider} {data.model} - ${data.daily_rate}/day
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                              {data.car_type} • Unlimited mileage
                            </div>
                          </div>
                          <BookingButton itemType="car" itemId={data.id} price={data.daily_rate} />
                        </div>
                      )
                    }
                  })}
                </div>
              </div>
            )
          ))}
        </div>
      )
    }

    return (
      <div
        style={{
          maxWidth: '75%',
          padding: '10px 14px',
          borderRadius: 10,
          background: 'var(--surface)',
          color: 'var(--text)',
          fontSize: 13,
          lineHeight: 1.4,
          wordWrap: 'break-word',
          border: '1px solid var(--border)',
          whiteSpace: 'pre-wrap',
        }}
      >
        {msg.text}
      </div>
    )
  }

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 200, fontFamily: 'Inter, sans-serif' }}>
      {/* Chat window */}
      {isOpen && (
        <div
          style={{
            width: 400,
            height: 550,
            background: 'white',
            borderRadius: 12,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            display: 'flex',
            flexDirection: 'column',
            marginBottom: 12,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 20px',
              background: 'var(--primary)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontWeight: 600,
              fontSize: 14,
              borderBottom: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <span>Travel Assistant</span>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              background: 'var(--bg)',
            }}
          >
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start',
                  gap: 8,
                }}
              >
                {renderMessage(msg)}
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.5s infinite' }} />
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.5s infinite 0.2s' }} />
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.5s infinite 0.4s' }} />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid var(--border)',
              background: 'var(--surface)',
              display: 'flex',
              gap: 8,
            }}
          >
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Book me a flight to Paris..."
              style={{
                flex: 1,
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '8px 12px',
                fontSize: 13,
                fontFamily: 'inherit',
                resize: 'none',
                outline: 'none',
                maxHeight: 60,
                color: 'var(--text)',
              }}
              disabled={loading}
              rows="1"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              style={{
                background: !input.trim() ? 'var(--border)' : 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                padding: '8px 12px',
                cursor: !input.trim() ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s',
              }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'var(--primary)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(0, 120, 212, 0.3)',
          fontSize: 24,
          transition: 'transform 0.2s',
          transform: isOpen ? 'scale(0.95)' : 'scale(1)',
        }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  )
}
