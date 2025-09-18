"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Store, Search, Star, MapPin } from "lucide-react"
import { toast } from "sonner"
import type { AppDispatch, RootState } from "../../store/store"
import { fetchStores, createStore } from "../../store/slices/storesSlice"
import { fetchUsers } from "../../store/slices/usersSlice"
import DashboardLayout from "../../components/Layout/DashboardLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const createStoreSchema = z.object({
  name: z.string().min(1, "Store name is required").max(60, "Store name must be at most 60 characters"),
  email: z.string().email("Invalid email address"),
  address: z.string().max(400, "Address must be at most 400 characters"),
  owner_id: z.string().min(1, "Please select a store owner"),
})

type CreateStoreForm = z.infer<typeof createStoreSchema>

const AdminStoresPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { stores, isLoading } = useSelector((state: RootState) => state.stores)
  const { users } = useSelector((state: RootState) => state.users)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateStoreForm>({
    resolver: zodResolver(createStoreSchema),
  })

  useEffect(() => {
    dispatch(fetchStores())
    dispatch(fetchUsers())
  }, [dispatch])

  const filteredStores = stores.filter(
    (store) =>
      store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const storeOwners = users.filter((user) => user.role === "owner")

  const onSubmit = async (data: CreateStoreForm) => {
    try {
      await dispatch(createStore(data)).unwrap()
      toast.success("Store created successfully!")
      reset()
      setShowCreateForm(false)
    } catch (error) {
      toast.error("Failed to create store")
    }
  }

  const getOwnerName = (ownerId: string) => {
    const owner = users.find((user) => user.id === ownerId)
    return owner ? owner.name : "Unknown Owner"
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Store Management</h1>
            <p className="text-muted-foreground">Manage all stores in the system</p>
          </div>
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Store
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search stores by name, address, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {showCreateForm && (
          <Card>
            <CardHeader>
              <CardTitle>Create New Store</CardTitle>
              <CardDescription>Add a new store to the system</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium">
                      Store Name
                    </label>
                    <Input id="name" placeholder="Enter store name (max 60 characters)" {...register("name")} />
                    {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">
                      Store Email
                    </label>
                    <Input id="email" type="email" placeholder="Enter store email" {...register("email")} />
                    {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="owner_id" className="text-sm font-medium">
                      Store Owner
                    </label>
                    <select
                      id="owner_id"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      {...register("owner_id")}
                    >
                      <option value="">Select a store owner</option>
                      {storeOwners.map((owner) => (
                        <option key={owner.id} value={owner.id}>
                          {owner.name} ({owner.email})
                        </option>
                      ))}
                    </select>
                    {errors.owner_id && <p className="text-sm text-destructive">{errors.owner_id.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="address" className="text-sm font-medium">
                    Store Address
                  </label>
                  <Input id="address" placeholder="Enter store address (max 400 characters)" {...register("address")} />
                  {errors.address && <p className="text-sm text-destructive">{errors.address.message}</p>}
                </div>

                <div className="flex space-x-2">
                  <Button type="submit">Create Store</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowCreateForm(false)
                      reset()
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Store className="h-5 w-5" />
              <span>All Stores ({filteredStores.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-muted rounded w-3/4"></div>
                      <div className="h-4 bg-muted rounded w-full"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-muted rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredStores.map((store) => (
                  <Card key={store.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-start justify-between">
                        <span className="line-clamp-1">{store.name}</span>
                        {store.averageRating && (
                          <div className="flex items-center space-x-1 text-sm">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span>{store.averageRating.toFixed(1)}</span>
                          </div>
                        )}
                      </CardTitle>
                      <CardDescription className="space-y-2">
                        <div className="flex items-start space-x-2">
                          <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                          <span className="line-clamp-2">{store.address}</span>
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="font-medium">Email:</span> {store.email}
                        </p>
                        <p>
                          <span className="font-medium">Owner:</span> {getOwnerName(store.owner_id)}
                        </p>
                        <p>
                          <span className="font-medium">Created:</span>{" "}
                          {new Date(store.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {store.total_ratings && store.total_ratings > 0 ? (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {store.total_ratings} review{store.total_ratings !== 1 ? "s" : ""}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{store.average_rating?.toFixed(1)} / 5.0</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No ratings yet</p>
                      )}
                    </CardContent>
                  </Card>
                ))}

                {filteredStores.length === 0 && (
                  <div className="col-span-full">
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <Store className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium mb-2">No stores found</h3>
                        <p className="text-muted-foreground text-center">
                          {searchQuery
                            ? `No stores match your search for "${searchQuery}"`
                            : "No stores have been created yet"}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

export default AdminStoresPage
