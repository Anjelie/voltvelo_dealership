import { Link } from 'react-router-dom'
import { formatPrice, stockLabel } from '../utils/api'

export default function VehicleCard({ vehicle, index = 0 }) {
  const { label, cls } = stockLabel(vehicle.stock_count)
  const isEV = vehicle.vehicle_type === 'electric_car'

  return (
    <Link
      to={`/vehicle/${vehicle.id}`}
      className={`group block bg-white rounded-2xl overflow-hidden border border-carbon-200 hover:border-carbon-400 hover:shadow-lg transition-all duration-300 opacity-0 animate-fade-up stagger-${Math.min(index + 1, 6)}`}
    >
      <div className="relative h-52 overflow-hidden bg-carbon-100">
        <img
          src={vehicle.image_url || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'}
          alt={vehicle.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800' }}
        />
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-mono px-2 py-1 rounded-full font-medium ${cls}`}>
            {label}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            isEV ? 'bg-blue-100 text-blue-700' : 'bg-volt-100 text-volt-700'
          }`}>
            {isEV ? '⚡ Electric Car' : '🚲 Cargo Bike'}
          </span>
        </div>
      </div>

      <div className="p-5">
        <p className="text-xs font-mono text-carbon-400 uppercase tracking-widest mb-1">{vehicle.brand}</p>
        <h3 className="font-display text-lg text-carbon-900 mb-3 leading-tight">{vehicle.name}</h3>

        <div className="flex gap-3 mb-4">
          {isEV ? (
            <>
              <Spec icon="🔋" label={`${vehicle.range_km} km`} />
              <Spec icon="⚡" label={`${vehicle.motor_power_kw} kW`} />
              <Spec icon="🕐" label={`${vehicle.charge_time_hours}h charge`} />
            </>
          ) : (
            <>
              <Spec icon="📦" label={`${vehicle.payload_kg} kg`} />
              <Spec icon="⚙️" label={`${vehicle.gear_count} gears`} />
              <Spec icon={vehicle.electric_assist ? '⚡' : '🚴'} label={vehicle.electric_assist ? `${vehicle.assist_range_km} km` : 'Manual'} />
            </>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="font-display text-2xl text-carbon-900">{formatPrice(vehicle.price)}</span>
          <span className="text-xs text-carbon-400 group-hover:text-volt-600 transition-colors">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  )
}

function Spec({ icon, label }) {
  return (
    <div className="flex items-center gap-1 bg-carbon-50 rounded-lg px-2 py-1">
      <span className="text-xs">{icon}</span>
      <span className="text-xs font-mono text-carbon-600">{label}</span>
    </div>
  )
}
