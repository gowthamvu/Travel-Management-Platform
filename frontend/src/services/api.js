import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const ADMIN_HEADERS = {
  'X-Admin-Demo-Auth': 'tourmate-demo-admin',
};

export const tourmateApi = {
  async getHealth() {
    const { data } = await apiClient.get('/health');
    return data.data;
  },

  async getDestinations(params = {}) {
    const { data } = await apiClient.get('/destinations', { params });
    return data.data;
  },

  async getDestinationById(id) {
    const { data } = await apiClient.get(`/destinations/${id}`);
    return data.data;
  },

  async getTrending() {
    const { data } = await apiClient.get('/trending');
    return data.data;
  },

  async getHotels(params = {}) {
    const { data } = await apiClient.get('/hotels', { params });
    return data.data;
  },

  async getHotelById(id) {
    const { data } = await apiClient.get(`/hotels/${id}`);
    return data.data;
  },

  async getAttractions(params = {}) {
    const { data } = await apiClient.get('/attractions', { params });
    return data.data;
  },

  async getNearby(params = {}) {
    const { data } = await apiClient.get('/nearby', { params });
    return data.data;
  },

  async getLiveNearby(params = {}) {
    const { data } = await apiClient.get('/live-nearby', { params });
    return data.data;
  },

  async getReviews(params = {}) {
    const { data } = await apiClient.get('/reviews', { params });
    return data.data;
  },

  async createReview(payload) {
    const { data } = await apiClient.post('/reviews', payload);
    return data.data;
  },

  async getItinerary(params = {}) {
    const { data } = await apiClient.get('/itinerary', { params });
    return data.data;
  },

  async getRecommendations(params = {}) {
    const { data } = await apiClient.get('/recommendations', { params });
    return data.data;
  },

  async compareDestinations(ids, params = {}) {
    const { data } = await apiClient.get('/compare', {
      params: { ids: ids.join(','), ...params },
    });
    return data.data;
  },

  async generateSmartTrip(payload) {
    const { data } = await apiClient.post('/trip/generate', payload);
    return data.data;
  },

  async sendChatMessage(message) {
    const { data } = await apiClient.post('/chat', { message });
    return data.data;
  },

  async getWeather(params = {}) {
    const openWeatherKey = (import.meta.env.VITE_OPENWEATHER_API_KEY || '').trim();
    if (openWeatherKey && params.city) {
      try {
        const res = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
          params: { q: `${params.city},IN`, appid: openWeatherKey, units: 'metric' },
          timeout: 5000,
        });
        const main = res.data.main || {};
        return {
          city: res.data.name || params.city,
          tempC: Math.round(main.temp ?? 24),
          feelsLikeC: Math.round(main.feels_like ?? 24),
          condition: (res.data.weather?.[0]?.description || 'Clear').replace(/\b\w/g, (c) =>
            c.toUpperCase()
          ),
          humidity: main.humidity ?? 60,
          windKmh: Math.round((res.data.wind?.speed ?? 3) * 3.6),
          seasonalNote: 'Live atmospheric reading retrieved via OpenWeatherMap.',
          isSample: false,
          sourceLabel: 'Live Weather (OpenWeatherMap)',
        };
      } catch {
        // Fall through to Flask backend sample-safe endpoint
      }
    }
    const { data } = await apiClient.get('/weather', { params });
    return data.data;
  },

  async getStatistics() {
    const { data } = await apiClient.get('/statistics');
    return data.data;
  },

  async adminCreateDestination(payload) {
    const { data } = await apiClient.post('/admin/destinations', payload, {
      headers: ADMIN_HEADERS,
    });
    return data.data;
  },

  async adminUpdateDestination(id, payload) {
    const { data } = await apiClient.put(`/admin/destinations/${id}`, payload, {
      headers: ADMIN_HEADERS,
    });
    return data.data;
  },

  async adminDeleteDestination(id) {
    const { data } = await apiClient.delete(`/admin/destinations/${id}`, {
      headers: ADMIN_HEADERS,
    });
    return data.data;
  },

  async adminCreateHotel(payload) {
    const { data } = await apiClient.post('/admin/hotels', payload, {
      headers: ADMIN_HEADERS,
    });
    return data.data;
  },

  async adminDeleteHotel(id) {
    const { data } = await apiClient.delete(`/admin/hotels/${id}`, {
      headers: ADMIN_HEADERS,
    });
    return data.data;
  },
};
