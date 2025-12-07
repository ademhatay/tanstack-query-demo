import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchDevices, fetchDevice, type Device } from '../api/devices'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export const Route = createFileRoute('/devices-advanced')({
    component: DevicesAdvancedPage,
})

function DevicesAdvancedPage() {
    const queryClient = useQueryClient()
    const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline'>('all')
    const [selectedId, setSelectedId] = useState<number | null>(null)

    // 1️⃣ Ana query - çeşitli gelişmiş options ile
    const {
        data: devices,
        isFetching,
        error,
        refetch,
    } = useQuery({
        queryKey: ['devices', { filter: statusFilter }],
        queryFn: fetchDevices,

        // ⏱️ staleTime: Veri 2 dakika taze kalsın
        staleTime: 1000 * 60 * 2,

        // 🗑️ gcTime: Cache'de 10 dakika tutulsun sonra temizlensin
        gcTime: 1000 * 60 * 10,

        // 🔄 retry: Hata durumunda 3 kez dene
        retry: 3,

        // 🪟 refetchOnWindowFocus: Sayfa odaklanınca refetch yapma
        refetchOnWindowFocus: false,

        // 🎯 select: Raw veriden türetilmiş view
        select: (data: Device[]) => {
            if (statusFilter === 'all') return data
            return data.filter((d) => d.status === statusFilter)
        },

        // 📦 placeholderData: İlk yüklemede boş array göster
        placeholderData: [] as Device[],
    })

    // 2️⃣ Koşullu query - enabled: ID yokken istek atma
    const deviceDetailQuery = useQuery({
        queryKey: ['device', selectedId],
        queryFn: () => fetchDevice(selectedId!),

        // ✅ enabled: ID seçilmeden query başlatma
        enabled: selectedId !== null,

        staleTime: 1000 * 60,
    })

    // 3️⃣ Prefetch örneği
    const handlePrefetch = (id: number) => {
        queryClient.prefetchQuery({
            queryKey: ['device', id],
            queryFn: () => fetchDevice(id),
            staleTime: 1000 * 60,
        })
    }

    if (error) {
        return (
            <div className="p-8 text-red-500">
                ❌ Hata: {(error as Error).message}
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <i className="ph ph-gear"></i> Gelişmiş Query Ayarları
                </h1>
                <p className="text-muted-foreground">
                    <code>staleTime</code>, <code>gcTime</code>, <code>retry</code>,
                    <code>enabled</code>, <code>select</code> ve daha fazlası
                </p>
            </div>

            <Separator />

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-4 bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium"><i className="ph ph-magnifying-glass"></i> Durum Filtresi:</label>
                    <Select
                        value={statusFilter}
                        onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filtre Seç" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Hepsi</SelectItem>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="offline">Offline</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Button variant="secondary" onClick={() => refetch()}>
                    <i className="ph ph-arrows-clockwise mr-2"></i> Manuel Yenile
                </Button>

                {isFetching && (
                    <Badge variant="secondary" className="animate-pulse">
                        <i className="ph ph-spinner ph-spin mr-1"></i> Yenileniyor...
                    </Badge>
                )}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left: Devices List */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <i className="ph ph-device-mobile"></i> Cihazlar ({devices?.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[400px] overflow-auto pr-2">
                        <div className="space-y-2">
                            {devices?.map((device) => (
                                <div
                                    key={device.id}
                                    className={`flex items-center justify-between p-3 rounded-md border cursor-pointer transition-colors hover:bg-accent ${selectedId === device.id ? 'bg-accent border-primary' : 'bg-card'}`}
                                    onClick={() => setSelectedId(device.id)}
                                    onMouseEnter={() => handlePrefetch(device.id)}
                                >
                                    <div className="flex items-center gap-3">
                                        {device.status === 'online' ? (
                                            <span className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                                        ) : (
                                            <span className="h-3 w-3 rounded-full bg-slate-400" />
                                        )}
                                        <span className="font-medium">{device.name}</span>
                                    </div>
                                    <span className="text-xs text-muted-foreground font-mono">#{device.id}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Right: Device Detail */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <i className="ph ph-clipboard-text"></i> Seçilen Cihaz Detayı
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="min-h-[200px] flex flex-col justify-center">
                            {selectedId === null ? (
                                <div className="text-center text-muted-foreground py-8">
                                    <i className="ph ph-hand-pointing text-4xl mb-2 block"></i>
                                    Detay görmek için bir cihaz seçin
                                </div>
                            ) : deviceDetailQuery.isLoading ? (
                                <div className="space-y-4">
                                    <Skeleton className="h-4 w-[250px]" />
                                    <Skeleton className="h-4 w-[200px]" />
                                    <Skeleton className="h-4 w-[150px]" />
                                </div>
                            ) : deviceDetailQuery.isError ? (
                                <div className="text-destructive flex items-center gap-2 bg-destructive/10 p-4 rounded-md">
                                    <i className="ph ph-warning-circle text-xl"></i>
                                    Hata: {(deviceDetailQuery.error as Error).message}
                                </div>
                            ) : deviceDetailQuery.data ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center py-2 border-b">
                                        <span className="text-muted-foreground">ID</span>
                                        <code className="bg-muted px-2 py-1 rounded text-sm">{deviceDetailQuery.data.id}</code>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b">
                                        <span className="text-muted-foreground">Ad</span>
                                        <span className="font-medium">{deviceDetailQuery.data.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b">
                                        <span className="text-muted-foreground">Durum</span>
                                        <Badge variant={deviceDetailQuery.data.status === 'online' ? 'default' : 'secondary'} className={deviceDetailQuery.data.status === 'online' ? 'bg-green-600 hover:bg-green-700' : ''}>
                                            {deviceDetailQuery.data.status === 'online' ? <><i className="ph-fill ph-check-circle mr-1"></i> Online</> : <><i className="ph-fill ph-x-circle mr-1"></i> Offline</>}
                                        </Badge>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Info Box */}
            <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <i className="ph ph-book-open"></i> Bu Sayfada Kullanılan Gelişmiş Özellikler
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { code: 'staleTime: 2dk', desc: 'Veri 2 dakika taze kalır' },
                            { code: 'gcTime: 10dk', desc: 'Cache temizlenme süresi' },
                            { code: 'retry: 3', desc: 'Hata durumunda 3 tekrar' },
                            { code: 'refetchOnWindowFocus', desc: 'Otomatik yenileme kapalı' },
                            { code: 'select: (data) => ...', desc: 'Veri transformasyonu' },
                            { code: 'enabled: id !== null', desc: 'Koşullu sorgulama' },
                            { code: 'prefetchQuery()', desc: 'Hover ile ön yükleme' },
                            { code: 'placeholderData: []', desc: 'İlk yükleme placeholder' },
                        ].map((item, i) => (
                            <div key={i} className="p-3 bg-background rounded-lg border shadow-sm">
                                <code className="text-xs font-semibold text-primary block mb-1">{item.code}</code>
                                <span className="text-xs text-muted-foreground">{item.desc}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
