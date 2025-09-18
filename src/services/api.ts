import axios from "axios"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      window.location.href = "/login"
    }
    return Promise.reject(error)
  },
)

export const authAPI = {
  login: (email: string, password: string) => api.post("/auth/login", { email, password }),
  signup: (userData: { name: string; email: string; password: string; address: string; role?: string }) =>
    api.post("/auth/signup", userData),
  logout: () => api.post("/auth/logout"),
  getProfile: () => api.get("/auth/profile"),
  updatePassword: (oldPassword: string, newPassword: string) =>
    api.put("/auth/update-password", { oldPassword, newPassword }),
}

export const storesAPI = {
  getStores: () => api.get("/stores"),
  searchStores: (query: string) => api.get(`/stores/search?q=${query}`),
  createStore: (storeData: { name: string; email: string; address: string; owner_id: string }) =>
    api.post("/admin/stores", storeData),
  rateStore: (storeId: string, rating: number) => api.post(`/stores/${storeId}/rating`, { rating }),
  updateRating: (storeId: string, rating: number) => api.put(`/stores/${storeId}/rating`, { rating }),
}

export const usersAPI = {
  getUsers: () => api.get("/admin/users"),
  createUser: (userData: { name: string; email: string; password: string; address: string; role: string }) =>
    api.post("/admin/users", userData),
}

export const ownerAPI = {
  getStoreRatings: () => api.get("/owner/store"),
  getAverageRating: () => api.get("/owner/store/average"),
}

export default api
