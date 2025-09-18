"use client"

import { Link, useLocation, useNavigate } from "react-router-dom"
import { useSelector, useDispatch } from "react-redux"
import { LayoutDashboard, Store, Users, Star, LogOut } from "lucide-react"
import type { RootState, AppDispatch } from "../../store/store"
import { logout } from "../../store/slices/authSlice"
import { Button } from "../ui/Button"

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const { user } = useSelector((state: RootState) => state.auth)

  const handleLogout = async () => {
    await dispatch(logout())
    navigate("/login")
  }

  const getNavItems = () => {
    const baseItems = [{ icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" }]

    if (user?.role === "admin") {
      return [
        ...baseItems,
        { icon: Users, label: "Users", path: "/admin/users" },
        { icon: Store, label: "Stores", path: "/admin/stores" },
        { icon: Store, label: "Browse Stores", path: "/stores" },
      ]
    }

    if (user?.role === "user") {
      return [...baseItems, { icon: Store, label: "Stores", path: "/stores" }]
    }

    if (user?.role === "owner") {
      return [
        { icon: LayoutDashboard, label: "Dashboard", path: "/owner/dashboard" },
        { icon: Star, label: "Store Ratings", path: "/owner/dashboard" },
      ]
    }

    return baseItems
  }

  const navItems = getNavItems()

  return (
    <div className="flex h-screen w-64 flex-col bg-card border-r border-border">
      <div className="flex h-16 items-center justify-center border-b border-border">
        <h1 className="text-xl font-bold text-primary">Store Rating</h1>
      </div>

      <nav className="flex-1 space-y-2 p-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="mb-4 text-sm">
          <p className="font-medium text-foreground">{user?.name}</p>
          <p className="text-muted-foreground capitalize">{user?.role}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout} className="w-full bg-transparent">
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}

export default Sidebar
