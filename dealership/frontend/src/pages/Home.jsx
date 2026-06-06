import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import { fetchVehicles, aiSearch } from '../utils/api'
import VehicleCard from '../components/VehicleCard'

const EXAMPLE_QUERIES = [
  'Cargo bike for two kids, under €5,000',
  'Electric car with over 500 km range',
  'Fast EV for motorway driving',
  'Family van with at least 7 seats',
  'Affordable electric car for commuting',
]

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [aiResults, setAiResults] = useState(null)
  const [interpreted, setInterpreted] = useState('')
  const [featured, setFeatured] = useState([])
  const [placeholder, setPlaceholder] = useState(EXAMPLE_QUERIES[0])
  const [typingIdx, setTypingIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const inputRef = useRef(null)
  const resultsRef = useRef(null)

  useEffect(() => {
    const target = EXAMPLE_QUERIES[typingIdx]
    let timeout
    if (!deleting && charIdx < target.length) {
      timeout = setTimeout(() => { setPlaceholder(target.slice(0, charIdx + 1)); setCharIdx(c => c + 1) }, 45)
    } else if (!deleting && charIdx === target.length) {
      timeout = setTimeout(() => setDeleting(true), 2200)
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => { setPlaceholder(target.slice(0, charIdx - 1)); setCharIdx(c => c - 1) }, 22)
    } else if (deleting && charIdx === 0) {
      setDeleting(false)
      setTypingIdx(i => (i + 1) % EXAMPLE_QUERIES.length)
    }
    return () => clearTimeout(timeout)
  }, [charIdx, deleting, typingIdx])

  useEffect(() => {
    fetchVehicles({ in_stock: true }).then(data => setFeatured(data.slice(0, 3))).catch(console.error)
  }, [])

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setAiResults(null)
    try {
      const result = await aiSearch(query)
      setAiResults(result.results)
      setInterpreted(result.interpreted_as)
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch {
      navigate(`/inventory?search=${encodeURIComponent(query)}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      {/* Hero */}
      <section className="relative bg-carbon-900 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 opacity-30"
            style={{ backgroundImage: 'radial-gradient(ellipse 80% 60% at 20% 60%, #15803d 0%, transparent 60%), radial-gradient(ellipse 60% 80% at 85% 20%, #14532d 0%, transparent 55%)' }}
          />
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 80px, rgba(255,255,255,0.03) 80px, rgba(255,255,255,0.03) 81px), repeating-linear-gradient(90deg, transparent, transparent 80px, rgba(255,255,255,0.03) 80px, rgba(255,255,255,0.03) 81px)' }}
          />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 bg-volt-600/20 border border-volt-600/30 text-volt-400 text-xs font-mono tracking-widest uppercase px-4 py-2 rounded-full mb-8 opacity-0 animate-fade-up">
            <span className="w-1.5 h-1.5 rounded-full bg-volt-400 animate-pulse" />
            AI-Powered Vehicle Search
          </div>

          <h1 className="font-display text-5xl md:text-6xl text-white leading-tight mb-4 opacity-0 animate-fade-up stagger-1">
            Describe Your<br />
            <span className="text-volt-400">Ideal Vehicle.</span>
          </h1>

          <p className="text-carbon-400 text-lg mb-12 opacity-0 animate-fade-up stagger-2">
            No scrolling. No filtering. Just tell us what you need.
          </p>

          <form onSubmit={handleSearch} className="relative opacity-0 animate-fade-up stagger-3">
            <div className="relative flex items-center bg-white rounded-2xl shadow-2xl shadow-black/40 overflow-hidden ring-1 ring-white/10">
              <span className="pl-5 text-carbon-300 text-xl shrink-0">⚡</span>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={placeholder}
                className="flex-1 px-4 py-5 text-carbon-900 placeholder-carbon-300 text-base focus:outline-none font-body bg-transparent"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="m-2 bg-volt-600 hover:bg-volt-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-7 py-3.5 rounded-xl font-medium text-sm transition-all shrink-0"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Searching...
                  </span>
                ) : 'Search'}
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {EXAMPLE_QUERIES.map(ex => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => { setQuery(ex); inputRef.current?.focus() }}
                  className="text-xs text-carbon-500 hover:text-white border border-carbon-700 hover:border-carbon-500 px-3 py-1.5 rounded-full transition-colors bg-carbon-900/40"
                >
                  {ex}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* AI Results */}
      {aiResults && (
        <section ref={resultsRef} className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-volt-500" />
                <p className="text-xs font-mono text-volt-600 uppercase tracking-widest">AI Result</p>
              </div>
              <p className="text-carbon-600 text-sm">{interpreted}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-carbon-400">{aiResults.length} vehicle{aiResults.length !== 1 ? 's' : ''}</span>
              <button
                onClick={() => { setAiResults(null); setQuery('') }}
                className="text-xs border border-carbon-200 text-carbon-500 hover:text-carbon-800 px-3 py-1.5 rounded-lg transition-colors"
              >
                Clear
              </button>
              <Link to="/inventory" className="text-xs bg-carbon-900 text-white px-3 py-1.5 rounded-lg hover:bg-carbon-700 transition-colors">
                Browse All →
              </Link>
            </div>
          </div>

          {aiResults.length === 0 ? (
            <div className="text-center py-16 text-carbon-400">
              <div className="text-4xl mb-3">🔍</div>
              <p className="font-display text-xl">No Matches Found</p>
              <p className="text-sm mt-2">Try different search terms or browse all vehicles.</p>
              <Link to="/inventory" className="mt-4 inline-block text-volt-600 hover:underline text-sm">Browse All Vehicles →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiResults.map((v, i) => <VehicleCard key={v.id} vehicle={v} index={i} />)}
            </div>
          )}
        </section>
      )}

      {/* Value props + featured — shown when no AI results active */}
      {!aiResults && (
        <>
          <section className="border-b border-carbon-200">
            <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
              <ValueProp icon="🧠" title="Understands Context"
                desc="Say 'cargo bike for two kids' — the AI understands payload, safety, and budget. No filter clicking required." />
              <ValueProp icon="⚡" title="Instant Results"
                desc="No load time, no scrolling through irrelevant results. The AI filters your entire inventory in seconds." />
              <ValueProp icon="🎯" title="Intent, Not Keywords"
                desc="'Something fast for the motorway' finds high-performance EVs. The AI thinks — it doesn't just search." />
            </div>
          </section>

          <section className="max-w-7xl mx-auto px-6 py-20">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="font-mono text-volt-600 text-xs tracking-widest uppercase mb-2">Highlights</p>
                <h2 className="font-display text-4xl text-carbon-900">Featured Vehicles</h2>
              </div>
              <Link to="/inventory" className="text-sm text-carbon-400 hover:text-carbon-900 transition-colors">
                Browse All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map((v, i) => <VehicleCard key={v.id} vehicle={v} index={i} />)}
            </div>
          </section>

          <section className="bg-white border-t border-carbon-200">
            <div className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-8">
              <TypeCard
                title="Electric Cars"
                sub="Range. Power. Elegance."
                desc="From city runabouts to long-distance SUVs — our electric cars combine German engineering with zero-emission driving."
                to="/inventory?type=electric_car"
                emoji="⚡"
                bg="bg-blue-50"
                accent="text-blue-700"
              />
              <TypeCard
                title="Cargo Bikes"
                sub="Family. Shopping. Delivery."
                desc="Electric-assist or manual — our cargo bikes replace the second car and make sustainable everyday transport genuinely practical."
                to="/inventory?type=cargo_bike"
                emoji="🚲"
                bg="bg-volt-50"
                accent="text-volt-700"
              />
            </div>
          </section>
        </>
      )}
    </main>
  )
}

function ValueProp({ icon, title, desc }) {
  return (
    <div className="flex gap-4">
      <div className="text-2xl shrink-0 mt-0.5">{icon}</div>
      <div>
        <h3 className="font-display text-lg text-carbon-900 mb-1">{title}</h3>
        <p className="text-carbon-500 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

function TypeCard({ title, sub, desc, to, emoji, bg, accent }) {
  return (
    <Link to={to} className={`group ${bg} rounded-2xl p-8 border border-carbon-200 hover:border-carbon-400 transition-all hover:shadow-md`}>
      <div className="text-4xl mb-4">{emoji}</div>
      <p className={`font-mono text-xs uppercase tracking-widest ${accent} mb-1`}>{sub}</p>
      <h3 className="font-display text-3xl text-carbon-900 mb-3">{title}</h3>
      <p className="text-carbon-600 text-sm leading-relaxed mb-6">{desc}</p>
      <span className={`text-sm font-medium ${accent} group-hover:underline`}>Explore Now →</span>
    </Link>
  )
}
