import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchVehicles, aiSearch } from '../utils/api'
import VehicleCard from '../components/VehicleCard'

export default function Inventory() {
  const [searchParams] = useSearchParams()
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [aiQuery, setAiQuery] = useState('')
  const [filters, setFilters] = useState({
    vehicle_type: searchParams.get('type') || '',
    in_stock: false,
    min_price: '',
    max_price: '',
    search: '',
  })

  async function loadVehicles(f = filters) {
    setLoading(true)
    setAiResult(null)
    try {
      const data = await fetchVehicles({
        vehicle_type: f.vehicle_type || undefined,
        in_stock: f.in_stock || undefined,
        min_price: f.min_price ? parseFloat(f.min_price) : undefined,
        max_price: f.max_price ? parseFloat(f.max_price) : undefined,
        search: f.search || undefined,
      })
      setVehicles(data)
    } catch (err) {
      console.error('Failed to load vehicles:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadVehicles() }, [])

  async function handleAiSearch(e) {
    e.preventDefault()
    if (!aiQuery.trim()) return
    setAiLoading(true)
    try {
      const result = await aiSearch(aiQuery)
      setAiResult(result)
      setVehicles(result.results)
    } catch {
      alert('AI search failed. Please make sure the backend is running and ANTHROPIC_API_KEY is set.')
    } finally {
      setAiLoading(false)
    }
  }

  function setFilter(key, val) {
    const updated = { ...filters, [key]: val }
    setFilters(updated)
    loadVehicles(updated)
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-10">
        <p className="font-mono text-volt-600 text-xs tracking-widest uppercase mb-2">Inventory</p>
        <h1 className="font-display text-4xl text-carbon-900">All Vehicles</h1>
      </div>

      {/* AI Search */}
      <div className="bg-carbon-900 rounded-2xl p-6 mb-8">
        <p className="font-mono text-volt-400 text-xs uppercase tracking-widest mb-3">⚡ AI Search</p>
        <form onSubmit={handleAiSearch} className="flex gap-3">
          <input
            value={aiQuery}
            onChange={e => setAiQuery(e.target.value)}
            placeholder='Describe what you are looking for — e.g. "Cargo bike under €4,000 with electric assist for two kids"'
            className="flex-1 bg-carbon-800 text-white placeholder-carbon-500 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-volt-500"
          />
          <button
            type="submit"
            disabled={aiLoading}
            className="bg-volt-500 hover:bg-volt-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium text-sm transition-colors whitespace-nowrap"
          >
            {aiLoading ? 'Searching...' : 'Ask AI'}
          </button>
          {aiResult && (
            <button
              type="button"
              onClick={() => { setAiResult(null); setAiQuery(''); loadVehicles() }}
              className="border border-carbon-600 text-carbon-400 hover:text-white px-4 py-3 rounded-xl text-sm transition-colors"
            >
              Reset
            </button>
          )}
        </form>
        {aiResult && (
          <p className="mt-3 text-carbon-400 text-sm">
            <span className="text-volt-400">✓</span> {aiResult.interpreted_as} — {aiResult.results.length} result(s)
          </p>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="lg:w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-carbon-200 p-5 sticky top-24">
            <h2 className="font-display text-lg text-carbon-900 mb-4">Filters</h2>

            <FilterSection label="Vehicle Type">
              {[
                { val: '', label: 'All Vehicles' },
                { val: 'electric_car', label: '⚡ Electric Cars' },
                { val: 'cargo_bike', label: '🚲 Cargo Bikes' },
              ].map(o => (
                <label key={o.val} className="flex items-center gap-2 cursor-pointer text-sm text-carbon-700 hover:text-carbon-900">
                  <input
                    type="radio"
                    name="type"
                    checked={filters.vehicle_type === o.val}
                    onChange={() => setFilter('vehicle_type', o.val)}
                    className="accent-volt-500"
                  />
                  {o.label}
                </label>
              ))}
            </FilterSection>

            <FilterSection label="Price (€)">
              <input
                type="number"
                placeholder="Min"
                value={filters.min_price}
                onChange={e => setFilter('min_price', e.target.value)}
                className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400 mb-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.max_price}
                onChange={e => setFilter('max_price', e.target.value)}
                className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400"
              />
            </FilterSection>

            <FilterSection label="Availability">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-carbon-700">
                <input
                  type="checkbox"
                  checked={filters.in_stock}
                  onChange={e => setFilter('in_stock', e.target.checked)}
                  className="accent-volt-500"
                />
                In Stock Only
              </label>
            </FilterSection>

            <FilterSection label="Search">
              <input
                type="text"
                placeholder="Brand, model..."
                value={filters.search}
                onChange={e => setFilter('search', e.target.value)}
                className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400"
              />
            </FilterSection>
          </div>
        </aside>

        {/* Vehicle Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-72 bg-carbon-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-24 text-carbon-400">
              <div className="text-5xl mb-4">🔍</div>
              <p className="font-display text-2xl">No Vehicles Found</p>
              <p className="text-sm mt-2">Try different filters or a new AI search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {vehicles.map((v, i) => <VehicleCard key={v.id} vehicle={v} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

function FilterSection({ label, children }) {
  return (
    <div className="mb-6">
      <p className="font-mono text-xs uppercase tracking-widest text-carbon-400 mb-3">{label}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}
