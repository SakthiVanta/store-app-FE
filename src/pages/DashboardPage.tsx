"use client"

import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../store/store"
import { fetchStores } from "../store/slices/storesSlice"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Star, Store, TrendingUp, Award } from "lucide-react"

const DashboardPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { stores } = useSelector((state: RootState) => state.stores)
  const { user } = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    dispatch(fetchStores())
  }, [dispatch])

  const topRatedStores = stores
    .filter((store) => store.averageRating > 0)
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 5)

  const recentStores = stores
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const stats = [
    {
      title: "Total Stores",
      value: stores.length,
      icon: Store,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Avg Rating",
      value:
        stores.length > 0
          ? (stores.reduce((acc, store) => acc + store.averageRating, 0) / stores.length).toFixed(1)
          : "0.0",
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Top Rated",
      value: topRatedStores.length > 0 ? topRatedStores[0]?.averageRating.toFixed(1) : "0.0",
      icon: Award,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Categories",
      value: new Set(stores.map((store) => store.category)).size,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground">Here's what's happening with stores today</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Rated Stores */}
        <Card>
          <CardHeader>
            <CardTitle>Top Rated Stores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topRatedStores.map((store, index) => (
                <div key={store.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-sm font-medium">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{store.name}</p>
                      <Badge variant="secondary" className="text-xs">
                        {store.category}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-medium">{store.averageRating.toFixed(1)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{store.totalRatings} reviews</p>
                  </div>
                </div>
              ))}
              {topRatedStores.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No rated stores yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Stores */}
        <Card>
          <CardHeader>
            <CardTitle>Recently Added Stores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentStores.map((store) => (
                <div key={store.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{store.name}</p>
                    <p className="text-sm text-muted-foreground">{store.description.slice(0, 50)}...</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{store.category}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(store.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
              {recentStores.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No stores available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default DashboardPage
