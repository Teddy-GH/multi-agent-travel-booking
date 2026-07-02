import { Plane } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-brand-700 font-bold text-xl tracking-tight">
          <Plane className="w-6 h-6 text-brand-600" />
          <span>Internova <span className="text-accent-500">Travel</span></span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-brand-600 transition-colors">Search</Link>
          <Link to="/itinerary" className="hover:text-brand-600 transition-colors">My Trips</Link>
          <div className="flex items-center gap-2 bg-brand-50 text-brand-700 px-3 py-1.5 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Alex Johnson
          </div>
        </nav>
      </div>
    </header>
  )
}
