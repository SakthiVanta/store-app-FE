import { useSelector } from "react-redux"
import type { RootState } from "../../store/store"
import DashboardLayout from "../../components/Layout/DashboardLayout"
import AdminDashboard from "./AdminDashboard"
import UserDashboard from "./UserDashboard"
import OwnerDashboard from "./OwnerDashboard"

const DashboardPage = () => {
  const { user } = useSelector((state: RootState) => state.auth)

  const renderDashboard = () => {
    switch (user?.role) {
      case "admin":
        return <AdminDashboard />
      case "user":
        return <UserDashboard />
      case "owner":
        return <OwnerDashboard />
      default:
        return <div>Loading...</div>
    }
  }

  return <DashboardLayout>{renderDashboard()}</DashboardLayout>
}

export default DashboardPage
