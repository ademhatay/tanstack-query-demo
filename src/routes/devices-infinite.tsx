import { createFileRoute } from '@tanstack/react-router'
import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchDevicesInfinite } from '../api/devices'
import { Button } from "@/components/ui/button"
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

export const Route = createFileRoute('/devices-infinite')({
    component: DevicesInfinitePageComponent,
})

function DevicesInfinitePageComponent() {
    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ['devices', 'infinite'],
        queryFn: ({ pageParam }: { pageParam: string | null }) => fetchDevicesInfinite(pageParam, 5),
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        staleTime: 1000 * 60, // 1 dakika taze kalsın
    })

    if (isLoading && !data) {
        return (
            <div className="container mx-auto p-6 space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-[300px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
                <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                    ))}
                </div>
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

    const allDevices = data!.pages.flatMap((page) => page.items)
    const loadedPages = data!.pages.length

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <i className="ph ph-rows"></i> Sonsuz Scroll (Infinite Query)
                </h1>
                <p className="text-muted-foreground">
                    <code>useInfiniteQuery</code> ile cursor-based sonsuz yükleme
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
                            <p className="text-sm text-muted-foreground">Yüklenen Cihaz</p>
                            <p className="text-2xl font-bold">{allDevices.length}</p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <i className="ph ph-copy text-xl"></i>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Sayfa Sayısı</p>
                            <p className="text-2xl font-bold">{loadedPages}</p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <i className="ph ph-link text-xl"></i>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Son Cursor</p>
                            <p className="text-lg font-mono truncate max-w-[150px]" title={data!.pages[loadedPages - 1]?.nextCursor || 'null'}>
                                {data!.pages[loadedPages - 1]?.nextCursor || 'null'}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Devices Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Cihaz Listesi</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">#</TableHead>
                                <TableHead>Durum</TableHead>
                                <TableHead>Ad</TableHead>
                                <TableHead className="text-right">ID</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allDevices.map((device, index) => (
                                <TableRow key={device.id}>
                                    <TableCell className="font-medium">{index + 1}</TableCell>
                                    <TableCell>
                                        <Badge variant={device.status === 'online' ? 'default' : 'secondary'} className={device.status === 'online' ? 'bg-green-600 hover:bg-green-700' : ''}>
                                            {device.status === 'online' ? (
                                                <><i className="ph-fill ph-circle mr-1 text-[8px]"></i> Online</>
                                            ) : (
                                                <><i className="ph-fill ph-circle mr-1 text-[8px]"></i> Offline</>
                                            )}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{device.name}</TableCell>
                                    <TableCell className="text-right font-mono text-muted-foreground">#{device.id}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Load More Button */}
            <div className="flex justify-center py-4">
                {hasNextPage ? (
                    <Button
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage}
                        size="lg"
                        className="w-full md:w-auto min-w-[200px]"
                    >
                        {isFetchingNextPage ? (
                            <><i className="ph ph-spinner ph-spin mr-2"></i> Yükleniyor...</>
                        ) : (
                            <><i className="ph ph-caret-down mr-2"></i> Daha Fazla Yükle</>
                        )}
                    </Button>
                ) : (
                    <div className="flex items-center gap-2 text-green-600 font-medium bg-green-50 px-4 py-2 rounded-full border border-green-200">
                        <i className="ph ph-check-circle text-xl"></i> Tüm cihazlar yüklendi!
                    </div>
                )}
            </div>

            {/* Info Box */}
            <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <i className="ph ph-book-open"></i> Bu Sayfada Kullanılan Özellikler
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { code: 'useInfiniteQuery', desc: 'Sonsuz scroll için özel hook' },
                            { code: 'initialPageParam: null', desc: 'İlk sayfa için cursor yok' },
                            { code: 'getNextPageParam', desc: 'Sonraki cursor\'ı backend\'den al' },
                            { code: 'fetchNextPage()', desc: 'Manuel olarak sonraki sayfayı yükle' },
                            { code: 'hasNextPage', desc: 'Daha fazla sayfa var mı kontrol et' },
                            { code: 'data.pages.flatMap()', desc: 'Tüm sayfaları tek listeye birleştir' },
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
