"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Search, Star, MapPin } from "lucide-react"
import { toast } from "sonner"
import type { AppDispatch, RootState } from "../../store/store"
import { fetchStores, rateStore, updateRating } from "../../store/slices/storesSlice"
import DashboardLayout from "../../components/Layout/DashboardLayout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/Card"
import { Input } from "../../components/ui/Input"
import { Button } from "../../components/ui/Button"

const StoresPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { stores, isLoading } = useSelector((state: RootState) => state.stores)
  const { user } = useSelector((state: RootState) => state.auth)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRatings, setSelectedRatings] = useState<{ [key: string]: number }>({})

  useEffect(() => {
    dispatch(fetchStores())
  }, [dispatch])

  const filteredStores = stores.filter(
    (store) =>
      store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleRating = async (storeId: string, rating: number) => {
    if (user?.role !== "user") {
      toast.error("Only regular users can rate stores")
      return
    }

    try {
      // Check if user has already rated this store (you might want to track this)
      const hasRated = false // This should come from your backend

      if (hasRated) {
        await dispatch(updateRating({ storeId, rating })).unwrap()
        toast.success("Rating updated successfully!")
      } else {
        await dispatch(rateStore({ storeId, rating })).unwrap()
        toast.success("Store rated successfully!")
      }

      // Refresh stores to get updated ratings
      dispatch(fetchStores())
    } catch (error) {
      toast.error("Failed to rate store")
    }
  }

  const StarRating = ({ storeId, currentRating }: { storeId: string; currentRating?: number }) => {
    const [hoveredRating, setHoveredRating] = useState(0)
    const rating = selectedRatings[storeId] || currentRating || 0

    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            className="focus:outline-none"
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            onClick={() => {
              setSelectedRatings((prev) => ({ ...prev, [storeId]: star }))
              handleRating(storeId, star)
            }}
            disabled={user?.role !== "user"}
          >
            <Star
              className={`h-5 w-5 transition-colors ${
                star <= (hoveredRating || rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground hover:text-yellow-400"
              } ${user?.role !== "user" ? "cursor-not-allowed" : "cursor-pointer"}`}
            />
          </button>
        ))}
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Browse Stores</h1>
          <p className="text-muted-foreground">Discover and rate stores in your area</p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search stores by name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => dispatch(fetchStores(searchQuery))} disabled={isLoading}>
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-full"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredStores.map((store) => (
              <Card key={store.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{store.name}</CardTitle>
                  <CardDescription className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                    <span className="line-clamp-2">{store.address}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">Current Rating:</span>
                      {store.average_rating ? (
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{store.average_rating.toFixed(1)}</span>
                          <span className="text-sm text-muted-foreground">({store.total_ratings} reviews)</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">No ratings yet</span>
                      )}
                    </div>
                  </div>

                  {user?.role === "user" && (
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Rate this store:</span>
                      <StarRating storeId={store.id} />
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground">
                    <p>Contact: {store.email}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && filteredStores.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No stores found</h3>
              <p className="text-muted-foreground text-center">
                {searchQuery
                  ? `No stores match your search for "${searchQuery}"`
                  : "No stores are available at the moment"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}

export default StoresPage
