import http from 'http'

const PORT = 3001

// In-memory device data
let devices = [
    { id: 1, name: 'iPhone 15 Pro', status: 'online' },
    { id: 2, name: 'MacBook Air M2', status: 'online' },
    { id: 3, name: 'iPad Pro 12.9', status: 'offline' },
    { id: 4, name: 'Apple Watch Ultra', status: 'online' },
    { id: 5, name: 'AirPods Pro', status: 'offline' },
    { id: 6, name: 'Samsung Galaxy S24', status: 'online' },
    { id: 7, name: 'Pixel 8 Pro', status: 'offline' },
    { id: 8, name: 'Dell XPS 15', status: 'online' },
    { id: 9, name: 'Surface Pro 9', status: 'online' },
    { id: 10, name: 'Lenovo ThinkPad X1', status: 'offline' },
    { id: 11, name: 'Asus ROG Phone', status: 'online' },
    { id: 12, name: 'OnePlus 12', status: 'offline' },
    { id: 13, name: 'Sony WH-1000XM5', status: 'online' },
    { id: 14, name: 'Bose QC45', status: 'offline' },
    { id: 15, name: 'Nintendo Switch OLED', status: 'online' },
    { id: 16, name: 'Steam Deck', status: 'online' },
    { id: 17, name: 'Kindle Paperwhite', status: 'offline' },
    { id: 18, name: 'Garmin Fenix 7', status: 'online' },
    { id: 19, name: 'Fitbit Sense 2', status: 'offline' },
    { id: 20, name: 'Ring Doorbell', status: 'online' },
    { id: 21, name: 'Nest Thermostat', status: 'online' },
    { id: 22, name: 'Philips Hue Bridge', status: 'offline' },
    { id: 23, name: 'Sonos One', status: 'online' },
    { id: 24, name: 'Apple TV 4K', status: 'online' },
    { id: 25, name: 'Roku Ultra', status: 'offline' },
]

let nextId = 26

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
}

// Parse JSON body
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = ''
        req.on('data', (chunk) => (body += chunk))
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {})
            } catch (e) {
                reject(e)
            }
        })
        req.on('error', reject)
    })
}

// Parse URL and query params
function parseUrl(url) {
    const [path, queryString] = url.split('?')
    const params = new URLSearchParams(queryString || '')
    return { path, params }
}

// Send JSON response
function sendJson(res, data, status = 200) {
    res.writeHead(status, { ...corsHeaders, 'Content-Type': 'application/json' })
    res.end(JSON.stringify(data))
}

// Main request handler
async function handleRequest(req, res) {
    const { path, params } = parseUrl(req.url)
    const method = req.method

    // Handle CORS preflight
    if (method === 'OPTIONS') {
        res.writeHead(204, corsHeaders)
        return res.end()
    }

    // Route: GET /devices (all or paginated or infinite)
    if (path === '/devices' && method === 'GET') {
        const page = parseInt(params.get('page')) || null
        const pageSize = parseInt(params.get('pageSize')) || 10
        const cursor = params.get('cursor')
        const limit = parseInt(params.get('limit')) || 10

        // Infinite scroll with cursor
        if (cursor !== null || params.has('cursor')) {
            const cursorIndex = cursor ? devices.findIndex((d) => d.id === parseInt(cursor)) : -1
            const startIndex = cursorIndex === -1 ? 0 : cursorIndex + 1
            const items = devices.slice(startIndex, startIndex + limit)
            const nextCursor = items.length === limit && startIndex + limit < devices.length
                ? String(items[items.length - 1].id)
                : null

            return sendJson(res, { items, nextCursor })
        }

        // Offset-based pagination
        if (page !== null) {
            const startIndex = (page - 1) * pageSize
            const data = devices.slice(startIndex, startIndex + pageSize)
            return sendJson(res, {
                data,
                page,
                pageSize,
                total: devices.length,
            })
        }

        // Return all devices
        return sendJson(res, devices)
    }

    // Route: GET /devices/:id
    const singleMatch = path.match(/^\/devices\/(\d+)$/)
    if (singleMatch && method === 'GET') {
        const id = parseInt(singleMatch[1])
        const device = devices.find((d) => d.id === id)
        if (!device) {
            return sendJson(res, { error: 'Device not found' }, 404)
        }
        return sendJson(res, device)
    }

    // Route: POST /devices
    if (path === '/devices' && method === 'POST') {
        try {
            const body = await parseBody(req)
            const newDevice = {
                id: nextId++,
                name: body.name || 'Unknown Device',
                status: body.status || 'offline',
            }
            devices.push(newDevice)
            return sendJson(res, newDevice, 201)
        } catch (e) {
            return sendJson(res, { error: 'Invalid JSON' }, 400)
        }
    }

    // Route: PUT /devices/:id
    if (singleMatch && method === 'PUT') {
        const id = parseInt(singleMatch[1])
        const index = devices.findIndex((d) => d.id === id)
        if (index === -1) {
            return sendJson(res, { error: 'Device not found' }, 404)
        }
        try {
            const body = await parseBody(req)
            devices[index] = { ...devices[index], ...body, id }
            return sendJson(res, devices[index])
        } catch (e) {
            return sendJson(res, { error: 'Invalid JSON' }, 400)
        }
    }

    // Route: DELETE /devices/:id
    if (singleMatch && method === 'DELETE') {
        const id = parseInt(singleMatch[1])
        const index = devices.findIndex((d) => d.id === id)
        if (index === -1) {
            return sendJson(res, { error: 'Device not found' }, 404)
        }
        devices.splice(index, 1)
        return sendJson(res, { success: true })
    }

    // 404 for unknown routes
    sendJson(res, { error: 'Not Found' }, 404)
}

// Create and start server
const server = http.createServer(handleRequest)

server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📱 Devices API ready with ${devices.length} devices`)
})
