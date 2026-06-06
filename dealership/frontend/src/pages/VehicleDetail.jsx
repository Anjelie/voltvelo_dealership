import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchVehicle, submitEnquiry, formatPrice, stockLabel } from '../utils/api'

export default function VehicleDetail() {
  const { id } = useParams()
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enquiry, setEnquiry] = useState({ name: '', email: '', phone: '', message: '', enquiry_type: 'general' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchVehicle(id).then(setVehicle).catch(console.error).finally(() => setLoading(false))
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await submitEnquiry({ ...enquiry, vehicle_id: parseInt(id) })
      setSubmitted(true)
    } catch {
      alert('Failed to send enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="max-w-5xl mx-auto px-6 py-20 text-center text-carbon-400">Loading...</div>
  if (!vehicle) return <div className="max-w-5xl mx-auto px-6 py-20 text-center text-carbon-400">Vehicle not found.</div>

  const isEV = vehicle.vehicle_type === 'electric_car'
  const { label, cls } = stockLabel(vehicle.stock_count)

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <Link to="/inventory" className="text-sm text-carbon-400 hover:text-carbon-900 transition-colors mb-8 inline-block">
        ← Back to Vehicles
      </Link>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Left: image + specs */}
        <div>
          <div className="relative rounded-2xl overflow-hidden h-80 bg-carbon-100 mb-6">
            <img
              src={vehicle.image_url}
              alt={vehicle.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800' }}
            />
            <div className="absolute top-4 left-4">
              <span className={`text-xs font-mono px-3 py-1 rounded-full font-medium ${cls}`}>{label}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-carbon-200 p-6">
            <h2 className="font-display text-xl text-carbon-900 mb-4">Technical Specifications</h2>
            <div className="grid grid-cols-2 gap-3">
              {isEV ? (
                <>
                  <SpecRow icon="🔋" label="Range" val={`${vehicle.range_km} km`} />
                  <SpecRow icon="⚡" label="Battery" val={`${vehicle.battery_kwh} kWh`} />
                  <SpecRow icon="🕐" label="Charge Time" val={`${vehicle.charge_time_hours}h`} />
                  <SpecRow icon="🏎️" label="Motor Power" val={`${vehicle.motor_power_kw} kW`} />
                  {vehicle.acceleration_0_100 && <SpecRow icon="⏱️" label="0–100 km/h" val={`${vehicle.acceleration_0_100}s`} />}
                  {vehicle.top_speed_kmh && <SpecRow icon="🚀" label="Top Speed" val={`${vehicle.top_speed_kmh} km/h`} />}
                </>
              ) : (
                <>
                  <SpecRow icon="📦" label="Payload" val={`${vehicle.payload_kg} kg`} />
                  <SpecRow icon="⚙️" label="Gears" val={`${vehicle.gear_count}`} />
                  <SpecRow icon="⚡" label="Electric Assist" val={vehicle.electric_assist ? 'Yes' : 'No'} />
                  {vehicle.assist_range_km && <SpecRow icon="🔋" label="Assist Range" val={`${vehicle.assist_range_km} km`} />}
                  {vehicle.frame_size && <SpecRow icon="📐" label="Frame Size" val={vehicle.frame_size} />}
                  {vehicle.cargo_volume_liters && <SpecRow icon="🗂️" label="Cargo Volume" val={`${vehicle.cargo_volume_liters} L`} />}
                </>
              )}
              <SpecRow icon="🎨" label="Colour" val={vehicle.color || '—'} />
              <SpecRow icon="📅" label="Year" val={vehicle.year || '—'} />
            </div>
          </div>
        </div>

        {/* Right: info + enquiry */}
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-carbon-400 mb-1">{vehicle.brand}</p>
          <h1 className="font-display text-4xl text-carbon-900 mb-3">{vehicle.name}</h1>
          <div className="font-display text-3xl text-volt-600 mb-6">{formatPrice(vehicle.price)}</div>

          {vehicle.description && (
            <p className="text-carbon-600 leading-relaxed mb-8">{vehicle.description}</p>
          )}

          <div className="bg-white rounded-2xl border border-carbon-200 p-6">
            <h2 className="font-display text-xl text-carbon-900 mb-4">
              {submitted ? '✅ Enquiry Sent' : 'Make An Enquiry'}
            </h2>

            {submitted ? (
              <div className="text-carbon-600 text-sm">
                <p>Thank you! We will be in touch within 24 hours.</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-volt-600 hover:underline text-sm"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-2">
                  {[
                    { val: 'general', label: 'General' },
                    { val: 'test_drive', label: 'Test Drive' },
                    { val: 'financing', label: 'Financing' },
                  ].map(t => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setEnquiry(e => ({ ...e, enquiry_type: t.val }))}
                      className={`flex-1 text-xs py-2 px-3 rounded-lg border transition-colors ${
                        enquiry.enquiry_type === t.val
                          ? 'bg-volt-500 border-volt-500 text-white'
                          : 'border-carbon-200 text-carbon-600 hover:border-carbon-400'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <FormField label="Full Name *">
                  <input
                    required
                    value={enquiry.name}
                    onChange={e => setEnquiry(q => ({ ...q, name: e.target.value }))}
                    placeholder="Jane Smith"
                    className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400"
                  />
                </FormField>

                <FormField label="Email Address *">
                  <input
                    required
                    type="email"
                    value={enquiry.email}
                    onChange={e => setEnquiry(q => ({ ...q, email: e.target.value }))}
                    placeholder="jane@example.com"
                    className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400"
                  />
                </FormField>

                <FormField label="Phone Number">
                  <input
                    type="tel"
                    value={enquiry.phone}
                    onChange={e => setEnquiry(q => ({ ...q, phone: e.target.value }))}
                    placeholder="+49 ..."
                    className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400"
                  />
                </FormField>

                <FormField label="Message">
                  <textarea
                    rows={3}
                    value={enquiry.message}
                    onChange={e => setEnquiry(q => ({ ...q, message: e.target.value }))}
                    placeholder="Any questions or requests..."
                    className="w-full border border-carbon-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt-400 resize-none"
                  />
                </FormField>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-volt-500 hover:bg-volt-600 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-colors"
                >
                  {submitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

function SpecRow({ icon, label, val }) {
  return (
    <div className="bg-carbon-50 rounded-xl p-3">
      <div className="text-lg mb-1">{icon}</div>
      <div className="text-xs text-carbon-400 font-mono">{label}</div>
      <div className="text-sm font-medium text-carbon-900">{val}</div>
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-mono text-carbon-500 uppercase tracking-widest mb-1">{label}</label>
      {children}
    </div>
  )
}
