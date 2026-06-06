import { useEffect, useState, useCallback } from 'react'
import { fetchVehicles, fetchEnquiries, createVehicle, updateVehicle, deleteVehicle, formatPrice, aiParseVehicle } from '../utils/api'

const EMPTY_EV = {
  vehicle_type: 'electric_car', name: '', brand: '', price: '', stock_count: 1,
  description: '', image_url: '', color: '', year: new Date().getFullYear(),
  range_km: '', battery_kwh: '', charge_time_hours: '', motor_power_kw: '',
  acceleration_0_100: '', top_speed_kmh: '',
}
const EMPTY_BIKE = {
  vehicle_type: 'cargo_bike', name: '', brand: '', price: '', stock_count: 1,
  description: '', image_url: '', color: '', year: new Date().getFullYear(),
  payload_kg: '', gear_count: '', electric_assist: true,
  assist_range_km: '', frame_size: '', cargo_volume_liters: '',
}

const TABS = ['Vehicles', 'Enquiries']

export default function Admin() {
  const [tab, setTab] = useState('Vehicles')
  const [vehicles, setVehicles] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [loadingVehicles, setLoadingVehicles] = useState(true)
  const [loadingEnquiries, setLoadingEnquiries] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_EV)
  const [saving, setSaving] = useState(false)
  const [aiDesc, setAiDesc] = useState('')
  const [aiParsing, setAiParsing] = useState(false)
  const [aiApplied, setAiApplied] = useState(false)

  const loadVehicles = useCallback(async () => {
    setLoadingVehicles(true)
    setError(null)
    try {
      const data = await fetchVehicles()
      setVehicles(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load vehicles:', err)
      setError('Could not load vehicles. Make sure the backend is running.')
    } finally {
      setLoadingVehicles(false)
    }
  }, [])

  const loadEnquiries = useCallback(async () => {
    setLoadingEnquiries(true)
    try {
      const data = await fetchEnquiries()
      setEnquiries(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load enquiries:', err)
    } finally {
      setLoadingEnquiries(false)
    }
  }, [])

  useEffect(() => {
    loadVehicles()
    loadEnquiries()
  }, [loadVehicles, loadEnquiries])

  function openNew() {
    setEditing(null)
    setForm({ ...EMPTY_EV })
    setAiDesc('')
    setAiApplied(false)
    setShowForm(true)
  }

  function openEdit(v) {
    setEditing(v.id)
    setForm({ ...v })
    setAiDesc('')
    setAiApplied(false)
    setShowForm(true)
  }

  function setType(t) {
    setForm(t === 'electric_car' ? { ...EMPTY_EV } : { ...EMPTY_BIKE })
    setAiApplied(false)
  }

  async function handleAiAssist(e) {
    e.preventDefault()
    if (!aiDesc.trim()) return
    setAiParsing(true)
    try {
      const result = await aiParseVehicle(aiDesc)
      if (result.success && result.vehicle) {
        const cleaned = {}
        for (const [k, v] of Object.entries(result.vehicle)) {
          cleaned[k] = v === null ? '' : v
        }
        setForm(f => ({ ...f, ...cleaned }))
        setAiApplied(true)
      }
    } catch {
      alert('AI parsing failed. Make sure ANTHROPIC_API_KEY is set in your backend environment.')
    } finally {
      setAiParsing(false)
    }
  }

  function fieldEl(key, label, type = 'text', opts = {}) {
    return (
      <div key={key}>
        <label className="block text-xs font-mono text-carbon-500 uppercase tracking-widest mb-1">{label}</label>
        {type === 'textarea' ? (
          <textarea rows={2} value={form[key] ?? ''}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400 resize-none" {...opts} />
        ) : type === 'checkbox' ? (
          <input type="checkbox" checked={!!form[key]}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))}
            className="accent-volt-500 w-4 h-4" />
        ) : (
          <input type={type} value={form[key] ?? ''}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400" {...opts} />
        )}
      </div>
    )
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form }
      const numFields = ['price', 'stock_count', 'year', 'range_km', 'battery_kwh',
        'charge_time_hours', 'motor_power_kw', 'acceleration_0_100', 'top_speed_kmh',
        'payload_kg', 'gear_count', 'assist_range_km', 'cargo_volume_liters']
      numFields.forEach(k => {
        if (payload[k] !== '' && payload[k] !== null && payload[k] !== undefined)
          payload[k] = Number(payload[k])
        else payload[k] = null
      })
      if (editing) await updateVehicle(editing, payload)
      else await createVehicle(payload)
      setShowForm(false)
      await loadVehicles()
    } catch (err) {
      alert('Error saving: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this vehicle?')) return
    try {
      await deleteVehicle(id)
      await loadVehicles()
    } catch (err) {
      alert('Error deleting: ' + err.message)
    }
  }

  const isEV = form.vehicle_type === 'electric_car'

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-mono tracking-widest uppercase px-3 py-1.5 rounded-full mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Internal Area — Not Public
          </div>
          <h1 className="font-display text-4xl text-carbon-900">Staff Dashboard</h1>
          <p className="text-carbon-400 text-sm mt-1">
            In production: a separate authenticated system at admin.voltvelo.de
          </p>
        </div>
        {tab === 'Vehicles' && (
          <button onClick={openNew}
            className="bg-volt-500 hover:bg-volt-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors">
            + Add Vehicle
          </button>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          ⚠️ {error} — <button onClick={loadVehicles} className="underline">Retry</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-carbon-100 rounded-xl p-1 w-fit mb-8">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t ? 'bg-white text-carbon-900 shadow-sm' : 'text-carbon-500 hover:text-carbon-700'
            }`}>
            {t}
            {t === 'Enquiries' && enquiries.length > 0 && (
              <span className="ml-2 bg-volt-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {enquiries.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Vehicles Tab ── */}
      {tab === 'Vehicles' && (
        <div className="bg-white rounded-2xl border border-carbon-200 overflow-hidden">
          {loadingVehicles ? (
            <div className="p-12 text-center text-carbon-400">
              <div className="w-6 h-6 border-2 border-carbon-200 border-t-carbon-500 rounded-full animate-spin mx-auto mb-3" />
              Loading vehicles...
            </div>
          ) : vehicles.length === 0 ? (
            <div className="p-12 text-center text-carbon-400">
              <div className="text-4xl mb-3">🚗</div>
              <p className="font-display text-xl text-carbon-700">No Vehicles Yet</p>
              <p className="text-sm mt-1 mb-4">Run <code className="bg-carbon-100 px-2 py-0.5 rounded text-carbon-600">python seed.py</code> in the backend folder to load sample data.</p>
              <button onClick={openNew} className="bg-volt-500 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-volt-600 transition-colors">
                Add First Vehicle
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-carbon-50 border-b border-carbon-200">
                <tr>
                  {['ID', 'Type', 'Brand / Model', 'Price', 'Stock', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-carbon-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vehicles.map(v => (
                  <tr key={v.id} className="border-b border-carbon-100 hover:bg-carbon-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-carbon-400">#{v.id}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        v.vehicle_type === 'electric_car' ? 'bg-blue-100 text-blue-700' : 'bg-volt-100 text-volt-700'
                      }`}>
                        {v.vehicle_type === 'electric_car' ? '⚡ Electric Car' : '🚲 Cargo Bike'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-carbon-900">{v.name}</div>
                      <div className="text-xs text-carbon-400">{v.brand}</div>
                    </td>
                    <td className="px-4 py-3 font-mono">{formatPrice(v.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`font-mono text-xs px-2 py-1 rounded-full ${
                        v.stock_count === 0 ? 'bg-red-100 text-red-700' :
                        v.stock_count <= 2 ? 'bg-amber-100 text-amber-700' :
                        'bg-volt-100 text-volt-700'
                      }`}>{v.stock_count}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(v)}
                          className="text-xs text-carbon-500 hover:text-carbon-900 border border-carbon-200 hover:border-carbon-400 px-3 py-1.5 rounded-lg transition-colors">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(v.id)}
                          className="text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Enquiries Tab ── */}
      {tab === 'Enquiries' && (
        <div className="space-y-4">
          {loadingEnquiries ? (
            <div className="p-12 text-center text-carbon-400">
              <div className="w-6 h-6 border-2 border-carbon-200 border-t-carbon-500 rounded-full animate-spin mx-auto mb-3" />
              Loading enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-carbon-200 p-12 text-center text-carbon-400">
              <div className="text-4xl mb-3">📬</div>
              <p className="font-display text-xl text-carbon-700">No Enquiries Yet</p>
              <p className="text-sm mt-1">Customer enquiries will appear here once submitted from the vehicle detail pages.</p>
            </div>
          ) : enquiries.map(e => (
            <div key={e.id} className="bg-white rounded-2xl border border-carbon-200 p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-carbon-100 flex items-center justify-center text-sm font-display text-carbon-600">
                    {e.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <div className="font-medium text-carbon-900 text-sm">{e.name}</div>
                    <div className="text-xs text-carbon-400">
                      {e.email}{e.phone ? ` · ${e.phone}` : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-full font-mono ${
                    e.enquiry_type === 'test_drive' ? 'bg-blue-100 text-blue-700' :
                    e.enquiry_type === 'financing'  ? 'bg-amber-100 text-amber-700' :
                    'bg-carbon-100 text-carbon-600'
                  }`}>
                    {e.enquiry_type === 'test_drive' ? '🚗 Test Drive' :
                     e.enquiry_type === 'financing'  ? '💶 Financing' : '💬 General'}
                  </span>
                  <span className="text-xs text-carbon-300 font-mono">
                    {e.created_at?.split('T')[0] || ''}
                  </span>
                </div>
              </div>

              {e.ai_summary && (
                <div className="flex items-start gap-2 bg-volt-50 border border-volt-200 rounded-xl px-4 py-3 mb-3">
                  <span className="text-volt-600 text-sm shrink-0">⚡</span>
                  <p className="text-sm text-volt-800">{e.ai_summary}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="bg-carbon-50 rounded-lg px-3 py-2">
                  <span className="text-carbon-400">Vehicle: </span>
                  <span className="text-carbon-700 font-medium">{e.vehicle_name || `Vehicle #${e.vehicle_id}`}</span>
                </div>
                {e.message && (
                  <div className="bg-carbon-50 rounded-lg px-3 py-2">
                    <span className="text-carbon-400">Message: </span>
                    <span className="text-carbon-700">{e.message}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Form Modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-carbon-900/60 backdrop-blur-sm z-50 flex items-start justify-center p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-carbon-200 w-full max-w-2xl my-8">
            <div className="p-6 border-b border-carbon-100 flex items-center justify-between">
              <h2 className="font-display text-2xl">{editing ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
              <button onClick={() => setShowForm(false)} className="text-carbon-400 hover:text-carbon-900 text-xl">✕</button>
            </div>

            <div className="p-6 space-y-5">

              {/* AI Assist */}
              {!editing && (
                <div className="bg-carbon-900 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-volt-400">⚡</span>
                    <p className="font-mono text-volt-400 text-xs uppercase tracking-widest">AI Assistant</p>
                    <span className="text-carbon-600 text-xs ml-auto">Describe the vehicle — form will be filled automatically</span>
                  </div>
                  <form onSubmit={handleAiAssist} className="flex gap-2">
                    <input
                      value={aiDesc}
                      onChange={e => setAiDesc(e.target.value)}
                      placeholder='e.g. "New electric sedan, 480km range, €38,500, 5 in stock, graphite grey"'
                      className="flex-1 bg-carbon-800 text-white placeholder-carbon-500 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-volt-500"
                    />
                    <button type="submit" disabled={aiParsing || !aiDesc.trim()}
                      className="bg-volt-500 hover:bg-volt-600 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap">
                      {aiParsing ? (
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Analysing...
                        </span>
                      ) : 'Fill Form'}
                    </button>
                  </form>
                  {aiApplied && (
                    <p className="mt-2 text-volt-400 text-xs flex items-center gap-1">
                      <span>✓</span> Form filled — please review and adjust before saving
                    </p>
                  )}
                </div>
              )}

              {/* Type Selector */}
              {!editing && (
                <div>
                  <label className="block text-xs font-mono text-carbon-500 uppercase tracking-widest mb-2">Vehicle Type</label>
                  <div className="flex gap-3">
                    {['electric_car', 'cargo_bike'].map(t => (
                      <button key={t} type="button" onClick={() => setType(t)}
                        className={`flex-1 py-2 px-4 rounded-xl text-sm border transition-colors ${
                          form.vehicle_type === t
                            ? 'bg-volt-500 border-volt-500 text-white'
                            : 'border-carbon-200 text-carbon-600'
                        }`}>
                        {t === 'electric_car' ? '⚡ Electric Car' : '🚲 Cargo Bike'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {fieldEl('name', 'Model Name', 'text', { required: true })}
                  {fieldEl('brand', 'Brand', 'text', { required: true })}
                  {fieldEl('price', 'Price (€)', 'number', { required: true, min: 0 })}
                  {fieldEl('stock_count', 'Stock Count', 'number', { min: 0 })}
                  {fieldEl('color', 'Colour')}
                  {fieldEl('year', 'Year', 'number')}
                </div>
                {fieldEl('description', 'Description', 'textarea')}
                {fieldEl('image_url', 'Image URL')}

                <hr className="border-carbon-100" />
                <p className="font-mono text-xs text-carbon-400 uppercase tracking-widest">
                  {isEV ? 'Electric Car — Technical Specs' : 'Cargo Bike — Technical Specs'}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {isEV ? (
                    <>
                      {fieldEl('range_km', 'Range (km)', 'number')}
                      {fieldEl('battery_kwh', 'Battery (kWh)', 'number')}
                      {fieldEl('charge_time_hours', 'Charge Time (hrs)', 'number')}
                      {fieldEl('motor_power_kw', 'Motor Power (kW)', 'number')}
                      {fieldEl('acceleration_0_100', '0–100 km/h (s)', 'number')}
                      {fieldEl('top_speed_kmh', 'Top Speed (km/h)', 'number')}
                    </>
                  ) : (
                    <>
                      {fieldEl('payload_kg', 'Payload (kg)', 'number')}
                      {fieldEl('gear_count', 'Gear Count', 'number')}
                      <div>
                        <label className="block text-xs font-mono text-carbon-500 uppercase tracking-widest mb-2">Electric Assist</label>
                        {fieldEl('electric_assist', '', 'checkbox')}
                      </div>
                      {fieldEl('assist_range_km', 'Assist Range (km)', 'number')}
                      {fieldEl('frame_size', 'Frame Size')}
                      {fieldEl('cargo_volume_liters', 'Cargo Volume (L)', 'number')}
                    </>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving}
                    className="flex-1 bg-volt-500 hover:bg-volt-600 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-colors">
                    {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Vehicle'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-6 border border-carbon-200 text-carbon-600 hover:border-carbon-400 rounded-xl font-medium transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
