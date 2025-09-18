"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Users, Store, Star, TrendingUp } from "lucide-react"
import type { AppDispatch, RootState } from "../../store/store"
import { fetchUsers } from "../../store/slices/usersSlice"
import { fetchStores } from "../../store/slices/storesSlice"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/Card"

const AdminDashboard = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { users } = useSelector((state: RootState) => state.users)
  const { stores } = useSelector((state: RootState) => state.stores)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
    averageRating: 0,
  })

  useEffect(() => {
    dispatch(fetchUsers())
    dispatch(fetchStores())
  }, [dispatch])

  useEffect(() => {
    const totalRatings = stores.reduce((sum, store) => sum + (store.total_ratings || 0), 0)
    const totalRatingSum = stores.reduce(
      (sum, store) => sum + (store.average_rating || 0) * (store.total_ratings || 0),
      0,
    )

    setStats({
      totalUsers: users.length,
      totalStores: stores.length,
      totalRatings,
      averageRating: totalRatings > 0 ? totalRatingSum / totalRatings : 0,
    })
  }, [users, stores])

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "Registered users",
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Total Stores",
      value: stats.totalStores,
      description: "Listed stores",
      icon: Store,
      color: "text-green-500",
    },
    {
      title: "Total Ratings",
      value: stats.totalRatings,
      description: "User ratings",
      icon: Star,
      color: "text-yellow-500",
    },
    {
      title: "Average Rating",
      value: stats.averageRating.toFixed(1),
      description: "Overall platform rating",
      icon: TrendingUp,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your Store Rating Platform</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
            <CardDescription>Latest registered users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.slice(0, 5).map((user) => (
                <div key={user.id} className="flex items-center space-x-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Rated Stores</CardTitle>
            <CardDescription>Stores with highest ratings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stores
                .filter((store) => store.average_rating && store.average_rating > 0)
                .sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0))
                .slice(0, 5)
                .map((store) => (
                  <div key={store.id} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{store.name}</p>
                      <p className="text-sm text-muted-foreground">{store.total_ratings} ratings</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{store.average_rating?.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdminDashboard
