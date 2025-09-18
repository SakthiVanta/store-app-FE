import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./slices/authSlice"
import storesReducer from "./slices/storesSlice"
import usersReducer from "./slices/usersSlice"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    stores: storesReducer,
    users: usersReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
