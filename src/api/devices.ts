export type Device = {
  id: number
  name: string
  status: 'online' | 'offline'
}

export type DevicesPage = {
  data: Device[]
  page: number
  pageSize: number
  total: number
}

export type DevicesInfinitePage = {
  items: Device[]
  nextCursor: string | null
}

// Statik JSON dosyasının yolu (public klasöründen servis edilir)
const DATA_URL = '/data/devices.json'

// Simüle edilmiş gecikme (gerçek API hissi için)
const simulateDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms))

// Tüm cihazları tutan cache (performans için)
let devicesCache: Device[] | null = null

// Statik dosyadan cihazları yükle
async function loadDevices(): Promise<Device[]> {
  if (devicesCache) return devicesCache

  const res = await fetch(DATA_URL)
  if (!res.ok) throw new Error('Cihazlar alınamadı')
  devicesCache = await res.json()
  return devicesCache!
}

// Cache'i temizle (veri değişikliklerinde kullanılır)
function clearCache() {
  devicesCache = null
}

// Fetch all devices
export async function fetchDevices(): Promise<Device[]> {
  await simulateDelay()
  return loadDevices()
}

// Fetch single device
export async function fetchDevice(id: number): Promise<Device> {
  await simulateDelay()
  const devices = await loadDevices()
  const device = devices.find(d => d.id === id)
  if (!device) throw new Error('Cihaz bulunamadı')
  return device
}

// Fetch paginated devices
export async function fetchDevicesPage(page: number, pageSize = 5): Promise<DevicesPage> {
  await simulateDelay()
  const devices = await loadDevices()

  const start = (page - 1) * pageSize
  const end = start + pageSize
  const paginatedData = devices.slice(start, end)

  return {
    data: paginatedData,
    page,
    pageSize,
    total: devices.length
  }
}

// Fetch devices for infinite scroll
export async function fetchDevicesInfinite(
  cursor: string | null,
  limit = 5,
): Promise<DevicesInfinitePage> {
  await simulateDelay()
  const devices = await loadDevices()

  // Cursor, son görünen öğenin ID'sini temsil ediyor
  let startIndex = 0
  if (cursor) {
    const cursorId = parseInt(cursor, 10)
    const cursorIndex = devices.findIndex(d => d.id === cursorId)
    if (cursorIndex !== -1) {
      startIndex = cursorIndex + 1
    }
  }

  const items = devices.slice(startIndex, startIndex + limit)
  const hasMore = startIndex + limit < devices.length
  const nextCursor = hasMore ? String(items[items.length - 1]?.id) : null

  return {
    items,
    nextCursor
  }
}

// ============================================
// MUTASYON İŞLEMLERİ (LocalStorage ile kalıcılık)
// ============================================

const STORAGE_KEY = 'devices-app-data'

// LocalStorage'dan veri yükle veya JSON'dan al
async function loadDevicesWithStorage(): Promise<Device[]> {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    return JSON.parse(stored)
  }

  // İlk yüklemede JSON'dan al
  const res = await fetch(DATA_URL)
  if (!res.ok) throw new Error('Cihazlar alınamadı')
  const devices = await res.json()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(devices))
  return devices
}

// LocalStorage'a kaydet
function saveDevicesToStorage(devices: Device[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(devices))
  devicesCache = devices
}

// Create new device
export async function createDevice(device: Omit<Device, 'id'>): Promise<Device> {
  await simulateDelay()
  const devices = await loadDevicesWithStorage()

  // Yeni ID oluştur
  const maxId = Math.max(...devices.map(d => d.id), 0)
  const newDevice: Device = {
    id: maxId + 1,
    ...device
  }

  const updatedDevices = [...devices, newDevice]
  saveDevicesToStorage(updatedDevices)

  return newDevice
}

// Update device
export async function updateDevice(device: Device): Promise<Device> {
  await simulateDelay()
  const devices = await loadDevicesWithStorage()

  const index = devices.findIndex(d => d.id === device.id)
  if (index === -1) throw new Error('Cihaz bulunamadı')

  devices[index] = device
  saveDevicesToStorage(devices)

  return device
}

// Delete device
export async function deleteDevice(id: number): Promise<void> {
  await simulateDelay()
  const devices = await loadDevicesWithStorage()

  const updatedDevices = devices.filter(d => d.id !== id)
  if (updatedDevices.length === devices.length) {
    throw new Error('Cihaz bulunamadı')
  }

  saveDevicesToStorage(updatedDevices)
}

// LocalStorage'ı sıfırla (orijinal verilere dön)
export function resetDevices(): void {
  localStorage.removeItem(STORAGE_KEY)
  clearCache()
}