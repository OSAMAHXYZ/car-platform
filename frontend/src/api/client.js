const API_BASE = import.meta.env.VITE_API_URL || '/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(path, options = {}) {
  const headers = { ...options.headers }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const isFormData = options.body instanceof FormData
  if (!isFormData && options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(options.body)
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `Request failed: ${res.status}`)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  login: async (username, password) => {
    const form = new URLSearchParams()
    form.append('username', username)
    form.append('password', password)
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.detail || 'Login failed')
    }
    return res.json()
  },

  me: () => request('/auth/me'),
  getStats: () => request('/vehicles/stats'),
  getVehicles: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.append(k, v)
    })
    const query = qs.toString()
    return request(`/vehicles${query ? `?${query}` : ''}`)
  },
  createVehicle: (data) =>
    request('/vehicles', { method: 'POST', body: data }),
  updateVehicle: (id, data) =>
    request(`/vehicles/${id}`, { method: 'PATCH', body: data }),
  uploadExcel: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/vehicles/upload', { method: 'POST', body: form })
  },
}
