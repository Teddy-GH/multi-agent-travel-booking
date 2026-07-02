import { useState } from 'react'
import { Activity, ChevronDown, ChevronUp } from 'lucide-react'

const AGENT_COLORS = {
  Orchestrator: { bg: 'var(--primary-lt)',  dot: 'var(--primary)' },
  SearchAgent:  { bg: '#e0f2fe',            dot: '#0284c7' },
  BookingAgent: { bg: '#f3e8ff',            dot: '#7c3aed' },
  PolicyAgent:  { bg: 'var(--warning-bg)',  dot: 'var(--warning)' },
  ServiceAgent: { bg: 'var(--success-bg)',  dot: 'var(--success)' },
}

function fmtTime(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function AgentTracePanel({ traces }) {
  const [open, setOpen] = useState(false)
  if (!traces || traces.length === 0) return null

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <button
        style={{
          width: '100%', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '12px 16px',
          background: 'var(--surface-hover)', border: 'none', cursor: 'pointer',
          borderBottom: open ? '1px solid var(--border-light)' : 'none',
        }}
        onClick={() => setOpen(o => !o)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={14} style={{ color: 'var(--primary)' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Execution Log</span>
          <span className="badge-blue">{traces.length} events</span>
        </div>
        {open
          ? <ChevronUp size={14} style={{ color: 'var(--text-muted)' }} />
          : <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
        }
      </button>

      {open && (
        <div style={{ maxHeight: 260, overflowY: 'auto' }}>
          {traces.map((t, i) => {
            const colors = AGENT_COLORS[t.agent] || { bg: '#f0f2f5', dot: 'var(--text-muted)' }
            return (
              <div
                key={i}
                className="animate-fade-in"
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '8px 16px', borderBottom: '1px solid var(--border-light)',
                }}
              >
                <span style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: colors.dot, flexShrink: 0, marginTop: 5,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{
                      background: colors.bg, color: colors.dot,
                      padding: '1px 7px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                    }}>
                      {t.agent}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>→</span>
                    <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>{t.event}</span>
                  </div>
                  {t.payload && (
                    <span style={{
                      fontSize: 10, color: 'var(--text-muted)',
                      fontFamily: 'monospace', display: 'block',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {JSON.stringify(t.payload)}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', flexShrink: 0 }}>
                  {fmtTime(t.timestamp)}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
