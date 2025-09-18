import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

interface User {
  id: string
  email: string
  name: string
  role: "admin" | "user" | "owner"
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface UsersState {
  users: User[]
  isLoading: boolean
  error: string | null
}

const initialState: UsersState = {
  users: [],
  isLoading: false,
  error: null,
}

// Async thunks
export const fetchUsers = createAsyncThunk("users/fetchUsers", async () => {
  const token = localStorage.getItem("token")
  const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
  const response = await fetch(`${apiUrl}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) throw new Error("Failed to fetch users")
  return response.json()
})

export const createUser = createAsyncThunk(
  "users/createUser",
  async (userData: User) => {
    const token = localStorage.getItem("token")
    const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
    const response = await fetch(`${apiUrl}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    })

    if (!response.ok) throw new Error("Failed to create user")
    return response.json()
  },
)

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async ({ id, ...userData }: Partial<User> & { id: string }) => {
    const token = localStorage.getItem("token")
    const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
    const response = await fetch(`${apiUrl}/users/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    })

    if (!response.ok) throw new Error("Failed to update user")
    return response.json()
  },
)

export const deleteUser = createAsyncThunk("users/deleteUser", async (id: string) => {
  const token = localStorage.getItem("token")
  const apiUrl = (import.meta as any).env?.VITE_API_URL || "";
  const response = await fetch(`${apiUrl}/users/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) throw new Error("Failed to delete user")
  return id
})

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch users
      .addCase(fetchUsers.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.isLoading = false
        state.users = action.payload
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to fetch users"
      })
      // Create user
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload)
      })
      .addCase(createUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to create user"
      })
      .addCase(createUser.pending, (state) => {
        state.isLoading = true
      })
      // Update user
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex((user) => user.id === action.payload.id)
        if (index !== -1) {
          state.users[index] = action.payload
        }
      })
      // Delete user
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((user) => user.id !== action.payload)
      })
  },
})

export const { clearError } = usersSlice.actions
export default usersSlice.reducer
