"use client"

import { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { Toaster } from "sonner"
import { checkAuth } from "./store/slices/authSlice"
import type { AppDispatch } from "./store/store"

// Pages
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"
import DashboardPage from "./pages/DashboardPage"
import AdminDashboard from "./pages/admin/AdminDashboard"
import AdminUsersPage from "./pages/admin/AdminUsersPage"
import AdminStoresPage from "./pages/admin/AdminStoresPage"
import OwnerDashboard from "./pages/owner/OwnerDashboard"
import StoresPage from "./pages/StoresPage"
import ProfilePage from "./pages/ProfilePage"

// Components
import ProtectedRoute from "./components/ProtectedRoute"
import Layout from "./components/Layout"

function App() {
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    dispatch(checkAuth())
  }, [dispatch])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="stores" element={<StoresPage />} />
          <Route path="profile" element={<ProfilePage />} />

          {/* Admin Routes */}
          <Route
            path="admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/users"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/stores"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminStoresPage />
              </ProtectedRoute>
            }
          />

          {/* Owner Routes */}
          <Route
            path="owner"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>

      <Toaster position="top-right" richColors />
    </div>
  )
}

export default App
