import { Cpu, Search, Shield, CreditCard, Mail, Check, AlertCircle, Loader2 } from 'lucide-react'

const PIPELINE = [
  {
    key: 'Orchestrator',
    label: 'Orchestrator',
    desc: 'Coordinates agents',
    Icon: Cpu,
  },
  {
    key: 'SearchAgent',
    label: 'Search',
    desc: 'Queries inventory',
    Icon: Search,
  },
  {
    key: 'PolicyAgent',
    label: 'Policy',
    desc: 'Validates compliance',
    Icon: Shield,
  },
  {
    key: 'BookingAgent',
    label: 'Booking',
    desc: 'Processes booking',
    Icon: CreditCard,
  },
  {
    key: 'ServiceAgent',
    label: 'Service',
    desc: 'Sends confirmation',
    Icon: Mail,
  },
]

/** Derive per-agent state from traces array */
function deriveStates(traces, loading) {
  const order = []
  const seen = new Set()
  for (const t of traces) {
    if (t.agent && !seen.has(t.agent)) {
      order.push(t.agent)
      seen.add(t.agent)
    }
  }
  const states = {}
  for (const step of PIPELINE) {
    const idx = order.indexOf(step.key)
    if (idx === -1) {
      states[step.key] = 'idle'
    } else if (idx === order.length - 1 && loading) {
      states[step.key] = 'active'
    } else {
      states[step.key] = 'done'
    }
  }
  return states
}

function StepIcon({ state, Icon }) {
  if (state === 'active') return (
    <div className="pipe-icon active">
      <Loader2 size={14} className="animate-spin-slow" />
    </div>
  )
  if (state === 'done') return (
    <div className="pipe-icon done">
      <Check size={14} />
    </div>
  )
  if (state === 'error') return (
    <div className="pipe-icon error">
      <AlertCircle size={14} />
    </div>
  )
  return (
    <div className="pipe-icon idle">
      <Icon size={14} />
    </div>
  )
}

const CONNECTOR_COLORS = { idle: '#e1e4e8', active: '#0078d4', done: '#0e7a0d', error: '#d13438' }

export default function AgentPipeline({ traces = [], loading = false }) {
  if (!traces.length && !loading) return null

  const states = deriveStates(traces, loading)
  const activeAgent = PIPELINE.find(s => states[s.key] === 'active')?.label

  return (
    <div
      className="card animate-fade-in"
      style={{ padding: '16px 20px', marginBottom: 24 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>Agent Pipeline</span>
          {loading && (
            <span className="badge-blue" style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
              background: 'var(--primary-lt)', color: 'var(--primary)'
            }}>
              <span className="agent-dot active" style={{ width: 6, height: 6 }} />
              {activeAgent ? `${activeAgent} running` : 'Processing…'}
            </span>
          )}
          {!loading && traces.length > 0 && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
              background: 'var(--success-bg)', color: 'var(--success)'
            }}>
              <Check size={10} /> Complete
            </span>
          )}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{traces.length} events</span>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
        {PIPELINE.map((step, i) => {
          const state = states[step.key]
          const isLast = i === PIPELINE.length - 1
          const connColor = state === 'done' ? CONNECTOR_COLORS.done
            : state === 'active' ? CONNECTOR_COLORS.active
            : CONNECTOR_COLORS.idle
          return (
            <div key={step.key} style={{ display: 'flex', alignItems: 'center', flex: isLast ? '0 0 auto' : 1 }}>
              {/* Step node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <StepIcon state={state} Icon={step.Icon} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    fontSize: 12, fontWeight: 600,
                    color: state === 'idle' ? 'var(--text-muted)' : state === 'active' ? 'var(--primary)' : 'var(--text)'
                  }}>
                    {step.label}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {step.desc}
                  </div>
                </div>
              </div>
              {/* Connector */}
              {!isLast && (
                <div style={{ flex: 1, height: 2, background: connColor, marginBottom: 26, transition: 'background .4s' }} />
              )}
            </div>
          )
        })}
      </div>

      {/* Latest event */}
      {traces.length > 0 && (
        <div style={{
          marginTop: 12, paddingTop: 12,
          borderTop: '1px solid var(--border-light)',
          fontSize: 11, color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center', gap: 6
        }}>
          <span style={{
            fontWeight: 600, color: 'var(--text-sec)',
            background: '#f0f2f5', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace'
          }}>
            {traces[traces.length - 1]?.agent}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
          <span>{traces[traces.length - 1]?.event}</span>
        </div>
      )}
    </div>
  )
}
