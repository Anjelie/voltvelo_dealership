import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-carbon-200 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">

        <div className="flex items-center gap-2">
          <span className="text-volt-600">⚡</span>
          <span className="font-display text-lg text-carbon-900">VoltVelo</span>
          <span className="text-carbon-300 text-sm ml-2">— Emission-free mobility since 2024</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-carbon-400">
          <Link to="/inventory" className="hover:text-carbon-700 transition-colors">Vehicles</Link>
          <span className="text-carbon-200">·</span>
          <span className="text-carbon-300">Privacy Policy</span>
          <span className="text-carbon-200">·</span>
          <span className="text-carbon-300">Imprint</span>
        </div>

        <div className="text-xs text-carbon-300">
          <span>© 2025 VoltVelo GmbH · </span>
          <Link
            to="/admin"
            className="text-carbon-300 hover:text-carbon-500 transition-colors underline-offset-2 hover:underline"
          >
            Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  )
}
