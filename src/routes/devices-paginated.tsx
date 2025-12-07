import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchDevicesPage, type DevicesPage } from '../api/devices'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"

export const Route = createFileRoute('/devices-paginated')({
    component: DevicesPaginatedPage,
})

function DevicesPaginatedPage() {
    const [page, setPage] = useState(1)
    const pageSize = 5

    const { data, isLoading, isError, error, isFetching, isPlaceholderData } = useQuery<DevicesPage>({
        queryKey: ['devices', 'page', page],
        queryFn: () => fetchDevicesPage(page, pageSize),
        placeholderData: (previousData) => previousData, // keepPreviousData pattern in v5
        staleTime: 1000 * 30, // 30 saniye taze kalsın
    })

    if (isLoading && !data) {
        return (
            <div className="container mx-auto p-6 space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-[300px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
                <Skeleton className="h-[300px] w-full" />
            </div>
        )
    }

    if (isError) {
        return (
            <div className="p-8 text-destructive flex items-center gap-2">
                <i className="ph ph-warning-circle text-xl"></i>
                Hata: {(error as Error).message}
            </div>
        )
    }

    const devices = data!.data
    const totalPages = Math.ceil(data!.total / data!.pageSize)

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <i className="ph ph-list-numbers"></i> Sayfalama (Pagination)
                </h1>
                <p className="text-muted-foreground">
                    <code>useQuery</code> + <code>placeholderData</code> ile sayfalı veri çekme
                </p>
            </div>

            <Separator />

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <i className="ph ph-chart-bar text-xl"></i>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Toplam Cihaz</p>
                            <p className="text-2xl font-bold">{data!.total}</p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <i className="ph ph-file-text text-xl"></i>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Sayfa Başına</p>
                            <p className="text-2xl font-bold">{pageSize}</p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <i className="ph ph-calculator text-xl"></i>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Aktif Sayfa</p>
                            <p className="text-2xl font-bold">{page} / {totalPages}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Devices Table */}
            <Card className={isPlaceholderData ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Cihaz Listesi</CardTitle>
                    {isFetching && <Badge variant="secondary" className="animate-pulse">Yükleniyor...</Badge>}
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">ID</TableHead>
                                <TableHead>Ad</TableHead>
                                <TableHead>Durum</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {devices.map((device) => (
                                <TableRow key={device.id}>
                                    <TableCell className="font-mono text-muted-foreground">#{device.id}</TableCell>
                                    <TableCell className="font-medium">{device.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={device.status === 'online' ? 'default' : 'secondary'} className={device.status === 'online' ? 'bg-green-600 hover:bg-green-700' : ''}>
                                            {device.status === 'online' ? (
                                                <><i className="ph-fill ph-circle mr-1 text-[8px]"></i> Online</>
                                            ) : (
                                                <><i className="ph-fill ph-circle mr-1 text-[8px]"></i> Offline</>
                                            )}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Pagination Controls */}
            <Pagination>
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                                e.preventDefault()
                                if (page > 1) setPage(p => p - 1)
                            }}
                            className={page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                    </PaginationItem>

                    {Array.from({ length: totalPages }).map((_, i) => (
                        <PaginationItem key={i}>
                            <PaginationLink
                                href="#"
                                isActive={page === i + 1}
                                onClick={(e) => {
                                    e.preventDefault()
                                    setPage(i + 1)
                                }}
                            >
                                {i + 1}
                            </PaginationLink>
                        </PaginationItem>
                    ))}

                    <PaginationItem>
                        <PaginationNext
                            href="#"
                            onClick={(e) => {
                                e.preventDefault()
                                if (page < totalPages) setPage(p => p + 1)
                            }}
                            className={page === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>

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
                            <code className="bg-background px-1 py-0.5 rounded border border-border">queryKey: ['devices', 'page', page]</code>
                            <span>- Her sayfa kendi cache entry'si</span>
                        </li>
                        <li className="flex gap-2">
                            <code className="bg-background px-1 py-0.5 rounded border border-border">placeholderData</code>
                            <span>- Sayfa değişirken eski veri gösterilir</span>
                        </li>
                        <li className="flex gap-2">
                            <code className="bg-background px-1 py-0.5 rounded border border-border">isPlaceholderData</code>
                            <span>- Placeholder gösteriliyorsa UI'da belirt</span>
                        </li>
                        <li className="flex gap-2">
                            <code className="bg-background px-1 py-0.5 rounded border border-border">staleTime: 30s</code>
                            <span>- Aynı sayfaya 30sn içinde dönersen tekrar istek atmaz</span>
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    )
}
