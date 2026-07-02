import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 15000 })

export const searchTravel = (payload) => api.post('/search', payload)
export const bookTravel   = (payload) => api.post('/book', payload)
export const getTraveler  = ()         => api.get('/traveler')
export const getPolicy    = ()         => api.get('/policy')
export const getItinerary = (id)       => api.get(`/itinerary/${id}`)
export const getNotifications = (id)   => api.get(`/notifications/${id}`)

export default api
