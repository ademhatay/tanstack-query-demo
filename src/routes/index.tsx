import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchDevices,
  createDevice,
  updateDevice,
  deleteDevice,
  type Device,
} from '../api/devices'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const queryClient = useQueryClient()
  const [newDeviceName, setNewDeviceName] = useState('')

  // 1️⃣ Cihazlar listesi
  const devicesQuery = useQuery({
    queryKey: ['devices'],
    queryFn: fetchDevices,
    staleTime: 1000 * 60 * 5, // 5 dakika taze kalsın
  })

  // 2️⃣ Yeni cihaz ekleme mutation
  const createMutation = useMutation({
    mutationFn: createDevice,
    onSuccess: (newDevice) => {
      queryClient.setQueryData<Device[]>(['devices'], (old) =>
        old ? [...old, newDevice] : [newDevice],
      )
      setNewDeviceName('')
    },
  })

  // 3️⃣ Cihaz güncelleme mutation
  const updateMutation = useMutation({
    mutationFn: updateDevice,
    onSuccess: (updated) => {
      queryClient.setQueryData<Device[]>(['devices'], (old) =>
        old ? old.map((d) => (d.id === updated.id ? updated : d)) : old,
      )
    },
  })

  // 4️⃣ Cihaz silme mutation
  const deleteMutation = useMutation({
    mutationFn: deleteDevice,
    onSuccess: (_, id) => {
      queryClient.setQueryData<Device[]>(['devices'], (old) =>
        old ? old.filter((d) => d.id !== id) : old,
      )
    },
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (newDeviceName.trim()) {
      createMutation.mutate({ name: newDeviceName.trim(), status: 'offline' })
    }
  }

  if (devicesQuery.isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex gap-4">
          <Skeleton className="h-10 w-full max-w-sm" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[200px]" />
          ))}
        </div>
      </div>
    )
  }

  if (devicesQuery.isError) {
    return (
      <div className="p-8 text-destructive flex items-center gap-2">
        <i className="ph ph-warning-circle text-xl"></i>
        Hata: {(devicesQuery.error as Error).message}
      </div>
    )
  }

  const devices = devicesQuery.data!

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <i className="ph ph-house"></i> Ana Sayfa - Temel CRUD
        </h1>
        <p className="text-muted-foreground">
          <code>useQuery</code> + <code>useMutation</code> ile cihaz listeleme, ekleme, güncelleme ve silme
        </p>
      </div>

      <Separator />

      {/* Create Device Form */}
      <Card className="bg-muted/50 border-dashed">
        <CardContent className="pt-6">
          <form onSubmit={handleCreate} className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-sm">
              <i className="ph ph-plus absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></i>
              <Input
                type="text"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                placeholder="Yeni cihaz adı..."
                className="pl-9"
              />
            </div>
            <Button
              type="submit"
              disabled={createMutation.isPending || !newDeviceName.trim()}
            >
              {createMutation.isPending ? <><i className="ph ph-spinner ph-spin mr-2"></i> Ekleniyor...</> : 'Ekle'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {devices.map((device) => (
          <Card key={device.id} className="group hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant={device.status === 'online' ? 'default' : 'secondary'} className={device.status === 'online' ? 'bg-green-600 hover:bg-green-700' : ''}>
                  {device.status === 'online' ? <i className="ph-fill ph-check-circle mr-1"></i> : <i className="ph-fill ph-minus-circle mr-1"></i>}
                  {device.status}
                </Badge>
                <span className="text-xs text-muted-foreground font-mono">#{device.id}</span>
              </div>
              <CardTitle className="pt-2 text-lg">{device.name}</CardTitle>
            </CardHeader>
            <CardFooter className="flex justify-between gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  updateMutation.mutate({
                    ...device,
                    status: device.status === 'online' ? 'offline' : 'online',
                  })
                }
                disabled={updateMutation.isPending}
                className="flex-1"
              >
                <i className="ph ph-arrows-clockwise mr-1"></i> Durum
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => deleteMutation.mutate(device.id)}
                disabled={deleteMutation.isPending}
              >
                <i className="ph ph-trash"></i>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Info Box */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <i className="ph ph-book-open"></i> Bu Sayfada Kullanılan Özellikler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <code className="bg-background px-1 py-0.5 rounded border border-border">useQuery</code>
              <span>- Cihaz listesini fetch etme</span>
            </li>
            <li className="flex gap-2">
              <code className="bg-background px-1 py-0.5 rounded border border-border">useMutation</code>
              <span>- Create, Update, Delete işlemleri</span>
            </li>
            <li className="flex gap-2">
              <code className="bg-background px-1 py-0.5 rounded border border-border">setQueryData</code>
              <span>- Cache'i manuel güncelleme (optimistic update)</span>
            </li>
            <li className="flex gap-2">
              <code className="bg-background px-1 py-0.5 rounded border border-border">staleTime</code>
              <span>- 5 dakika boyunca tekrar istek atmama</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}