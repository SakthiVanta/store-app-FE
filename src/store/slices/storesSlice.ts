import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

interface Store {
  id: string
  name: string
  description: string
  category: string
  address: string
  phone: string
  email: string
  website?: string
  ownerId: string
  averageRating: number
  totalRatings: number
  createdAt: string
  updatedAt: string
}

interface StoresState {
  stores: Store[]
  currentStore: Store | null
  isLoading: boolean
  error: string | null
}

const initialState: StoresState = {
  stores: [],
  currentStore: null,
  isLoading: false,
  error: null,
}

// Async thunks
export const fetchStores = createAsyncThunk("stores/fetchStores", async () => {
  const token = localStorage.getItem("token");
  const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
  const response = await fetch(`${apiUrl}/stores`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) throw new Error("Failed to fetch stores");
  return response.json()
})

export const createStore = createAsyncThunk(
  "stores/createStore",
  async (storeData: Omit<Store, "id" | "averageRating" | "totalRatings" | "createdAt" | "updatedAt">) => {
    const token = localStorage.getItem("token")
    const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
    const response = await fetch(`${apiUrl}/stores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(storeData),
    })

    if (!response.ok) throw new Error("Failed to create store")
    return response.json()
  },
)

export const updateStore = createAsyncThunk(
  "stores/updateStore",
  async ({ id, ...storeData }: Partial<Store> & { id: string }) => {
    const token = localStorage.getItem("token")
    const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
    const response = await fetch(`${apiUrl}/stores/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(storeData),
    })

    if (!response.ok) throw new Error("Failed to update store")
    return response.json()
  },
)

export const deleteStore = createAsyncThunk("stores/deleteStore", async (id: string) => {
  const token = localStorage.getItem("token")
  const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
  const response = await fetch(`${apiUrl}/stores/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) throw new Error("Failed to delete store")
  return id
})

const storesSlice = createSlice({
  name: "stores",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setCurrentStore: (state, action) => {
      state.currentStore = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch stores
      .addCase(fetchStores.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchStores.fulfilled, (state, action) => {
        state.isLoading = false
        state.stores = action.payload
      })
      .addCase(fetchStores.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to fetch stores"
      })
      // Create store
      .addCase(createStore.fulfilled, (state, action) => {
        state.stores.push(action.payload)
      })
      // Update store
      .addCase(updateStore.fulfilled, (state, action) => {
        const index = state.stores.findIndex((store) => store.id === action.payload.id)
        if (index !== -1) {
          state.stores[index] = action.payload
        }
      })
      // Delete store
      .addCase(deleteStore.fulfilled, (state, action) => {
        state.stores = state.stores.filter((store) => store.id !== action.payload)
      })
  },
})

export const { clearError, setCurrentStore } = storesSlice.actions
export default storesSlice.reducer
