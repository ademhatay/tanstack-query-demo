import { queryOptions } from '@tanstack/react-query'
import { fetchDevices, fetchDevice } from '../../api/devices'

// Shared query options for all devices
export const devicesQueryOptions = queryOptions({
    queryKey: ['devices'],
    queryFn: fetchDevices,
    staleTime: 1000 * 60 * 5, // 5 dakika taze kalsın
})

// Shared query options for single device
export const deviceQueryOptions = (id: number) =>
    queryOptions({
        queryKey: ['device', id],
        queryFn: () => fetchDevice(id),
        staleTime: 1000 * 60 * 5,
    })
