import { useSuspenseQuery } from '@tanstack/react-query'
import { devicesQueryOptions } from '../lib/queries/devices'


export function DevicesSidebar() {
    const { data: devices } = useSuspenseQuery(devicesQueryOptions)

    return (
        <aside className="w-64 border-r bg-muted/20 sticky top-14 h-[calc(100vh-3.5rem)] hidden md:block overflow-hidden flex flex-col">
            <div className="p-4 border-b">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                    <i className="ph ph-device-mobile"></i>
                    Cihaz Listesi
                </h4>
            </div>
            <div className="p-4 space-y-1 overflow-auto flex-1">
                {devices.slice(0, 15).map((device) => (
                    <div key={device.id} className="text-sm flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
                        {device.status === 'online' ? (
                            <span className="h-2 w-2 rounded-full bg-green-500" />
                        ) : (
                            <span className="h-2 w-2 rounded-full bg-slate-400" />
                        )}
                        <span className="truncate">{device.name}</span>
                    </div>
                ))}
                {devices.length > 15 && (
                    <div className="text-xs text-muted-foreground p-2 text-center">
                        <i className="ph ph-dots-three"></i> ve {devices.length - 15} tane daha...
                    </div>
                )}
            </div>
        </aside>
    )
}
