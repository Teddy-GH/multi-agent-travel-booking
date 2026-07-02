import { Plane, Search, MapPin, Cpu, Bot, LayoutDashboard } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const AGENTS = [
  { name: 'Orchestrator' },
  { name: 'SearchAgent' },
  { name: 'PolicyAgent' },
  { name: 'BookingAgent' },
  { name: 'ServiceAgent' },
]

function NavItem({ icon: Icon, label, to, badge }) {
  const { pathname } = useLocation()
  const isActive = pathname === to
  return (
    <Link to={to} className={`nav-item ${isActive ? 'active' : ''}`}>
      <Icon size={16} />
      <span>{label}</span>
      {badge && <span className="nav-badge">{badge}</span>}
    </Link>
  )
}

export default function Sidebar({ agentStates = {} }) {
  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Plane size={17} />
        </div>
        <div>
          <div className="brand-name">Inspire</div>
          <div className="brand-sub">AI Travel Planner</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Navigation</div>
          <NavItem icon={LayoutDashboard} label="Dashboard" to="/" />
          <NavItem icon={Search} label="Search Trips" to="/search" />
          <NavItem icon={MapPin} label="My Trips" to="/itinerary" />
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Agent Pipeline</div>
          <div style={{ padding: '2px 0' }}>
            {AGENTS.map(agent => {
              const state = agentStates[agent.name] || 'idle'
              const labels = { idle: 'Ready', active: 'Running…', done: 'Complete', error: 'Error' }
              return (
                <div className="agent-row" key={agent.name}>
                  <span className={`agent-dot ${state}`} />
                  <span style={{ flex: 1, fontWeight: 500, color: 'var(--text)' }}>{agent.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{labels[state]}</span>
                </div>
              )
            })}
          </div>
        </div>
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Bot size={13} />
          Multi-Agent System · v1.0
        </div>
      </div>
    </aside>
  )
}
