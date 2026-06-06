import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const { pathname } = useLocation()

  const link = (to, label) => (
    <Link
      to={to}
      className={`text-sm font-body tracking-wide transition-colors ${
        pathname === to
          ? 'text-volt-600 font-medium'
          : 'text-carbon-600 hover:text-carbon-900'
      }`}
    >
      {label}
    </Link>
  )

  return (
    <nav className="sticky top-0 z-50 bg-carbon-50/90 backdrop-blur border-b border-carbon-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-volt-600 text-xl">⚡</span>
          <span className="font-display text-xl text-carbon-900">VoltVelo</span>
        </Link>
        <div className="flex items-center gap-8">
          {link('/', 'Home')}
          {link('/inventory', 'Vehicles')}
        </div>
      </div>
    </nav>
  )
}
