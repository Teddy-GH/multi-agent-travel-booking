import { useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Bell, HelpCircle } from 'lucide-react'
import Sidebar from './components/Sidebar'
import ChatBot from './components/ChatBot'
import Dashboard from './pages/Dashboard'
import SearchPage from './pages/SearchPage'
import ItineraryPage from './pages/ItineraryPage'

const PAGE_TITLES = {
  '/':          'Search Trips',
  '/dashboard': 'Dashboard',
  '/itinerary': 'My Trips',
}

export default function App() {
  const [agentStates, setAgentStates] = useState({})
  const { pathname } = useLocation()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar agentStates={agentStates} />

      <div className="main-area">
        {/* Topbar */}
        <div className="topbar">
          <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
            {PAGE_TITLES[pathname] || 'Internova Travel'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 6 }}>
              <HelpCircle size={18} />
            </button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 6 }}>
              <Bell size={18} />
            </button>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--primary-lt)', color: 'var(--primary)',
              padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
            }}>
              <span className="status-dot" />
              Alex Johnson
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/search"    element={<SearchPage onAgentStates={setAgentStates} />} />
            <Route path="/itinerary" element={<ItineraryPage />} />
          </Routes>
        </div>
      </div>

      {/* Global chatbot */}
      <ChatBot />
    </div>
  )
}
