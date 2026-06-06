const BASE = '/api'

export async function fetchVehicles(filters = {}) {
  const params = new URLSearchParams()
  if (filters.vehicle_type) params.set('vehicle_type', filters.vehicle_type)
  if (filters.min_price !== undefined && filters.min_price !== '') params.set('min_price', filters.min_price)
  if (filters.max_price !== undefined && filters.max_price !== '') params.set('max_price', filters.max_price)
  if (filters.in_stock) params.set('in_stock', 'true')
  if (filters.search) params.set('search', filters.search)
  const res = await fetch(`${BASE}/vehicles/?${params}`)
  if (!res.ok) throw new Error('Failed to fetch vehicles')
  return res.json()
}

export async function fetchVehicle(id) {
  const res = await fetch(`${BASE}/vehicles/${id}`)
  if (!res.ok) throw new Error('Vehicle not found')
  return res.json()
}

export async function createVehicle(data) {
  const res = await fetch(`${BASE}/vehicles/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to create vehicle')
  return res.json()
}

export async function updateVehicle(id, data) {
  const res = await fetch(`${BASE}/vehicles/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to update vehicle')
  return res.json()
}

export async function deleteVehicle(id) {
  const res = await fetch(`${BASE}/vehicles/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete vehicle')
}

export async function submitEnquiry(data) {
  const res = await fetch(`${BASE}/enquiries/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to submit enquiry')
  return res.json()
}

export async function fetchEnquiries() {
  const res = await fetch(`${BASE}/enquiries/`)
  if (!res.ok) throw new Error('Failed to fetch enquiries')
  return res.json()
}

export async function aiSearch(query) {
  const res = await fetch(`${BASE}/search/ai`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  })
  if (!res.ok) throw new Error('AI search failed')
  return res.json()
}

export async function aiParseVehicle(description) {
  const res = await fetch(`${BASE}/admin/parse-vehicle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description })
  })
  if (!res.ok) throw new Error('AI parsing failed')
  return res.json()
}

export function formatPrice(price) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

export function stockLabel(count) {
  if (count === 0) return { label: 'Out of Stock', cls: 'bg-red-100 text-red-700' }
  if (count <= 2) return { label: `Only ${count} left`, cls: 'bg-amber-100 text-amber-700' }
  return { label: 'In Stock', cls: 'bg-volt-100 text-volt-700' }
}
