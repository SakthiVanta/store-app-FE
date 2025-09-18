"use client"

import { useSelector, useDispatch } from "react-redux"
import { Link, useLocation } from "react-router-dom"
import type { RootState } from "../store/store"
import { logout } from "../store/slices/authSlice"
import { Button } from "./ui/button"
import { LayoutDashboard, Store, Users, Settings, LogOut, BarChart3, Star } from "lucide-react"

const Sidebar = () => {
  const { user } = useSelector((state: RootState) => state.auth)
  const dispatch = useDispatch()
  const location = useLocation()

  const handleLogout = () => {
    dispatch(logout())
  }

  const getNavItems = () => {
    const baseItems = [{ icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" }]

    if (user?.role === "admin") {
      return [
        { icon: LayoutDashboard, label: "Admin Dashboard", path: "/admin" },
        { icon: Users, label: "Users", path: "/admin/users" },
        { icon: Store, label: "Stores", path: "/admin/stores" },
        { icon: Settings, label: "Profile", path: "/profile" },
      ]
    }

    if (user?.role === "owner") {
      return [
        { icon: LayoutDashboard, label: "Dashboard", path: "/owner" },
        { icon: BarChart3, label: "Analytics", path: "/owner/analytics" },
        { icon: Settings, label: "Profile", path: "/profile" },
      ]
    }

    return [
      ...baseItems,
      { icon: Store, label: "Browse Stores", path: "/stores" },
      { icon: Star, label: "My Ratings", path: "/ratings" },
      { icon: Settings, label: "Profile", path: "/profile" },
    ]
  }

  const navItems = getNavItems()

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Store Rating</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {user?.role === "admin" ? "Admin Panel" : user?.role === "owner" ? "Store Owner" : "User Dashboard"}
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-medium">{user?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={handleLogout} className="w-full bg-transparent">
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  )
}

export default Sidebar
