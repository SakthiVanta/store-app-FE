import { useSelector } from "react-redux"
import type { RootState } from "../store/store"

const Header = () => {
  const { user } = useSelector((state: RootState) => state.auth)

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
  }

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">
            {getGreeting()}, {user?.name}
          </h2>
          <p className="text-muted-foreground">
            Welcome to your {user?.role === "admin" ? "admin" : user?.role} dashboard
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">{user?.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
