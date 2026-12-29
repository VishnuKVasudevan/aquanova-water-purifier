import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const DATA_FILE = path.resolve(__dirname, '.local-sync-data.json');

interface SyncStore {
  orders: Array<Record<string, unknown>>;
  dealers: Array<Record<string, unknown>>;
  bookings: Array<Record<string, unknown>>;
}

function readStore(): SyncStore {
  if (!fs.existsSync(DATA_FILE)) {
    const empty: SyncStore = { orders: [], dealers: [], bookings: [] };
    return empty;
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) as SyncStore;
  } catch {
    return { orders: [], dealers: [], bookings: [] };
  }
}

function writeStore(data: SyncStore) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(payload));
}

function localSyncPlugin(): Plugin {
  return {
    name: 'aquanova-local-sync',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (!url.startsWith('/__local-sync')) return next();

        if (req.method === 'OPTIONS') {
          return sendJson(res, 200, { ok: true });
        }

        const store = readStore();

        // GET state
        if (req.method === 'GET' && url === '/__local-sync/state') {
          return sendJson(res, 200, store);
        }

        // Seed defaults once if client passes initial seed data
        if (req.method === 'POST' && url === '/__local-sync/init') {
          if (!fs.existsSync(DATA_FILE)) {
            const body = await readBody(req);
            const seeded: SyncStore = {
              orders: Array.isArray(body.orders) ? (body.orders as Array<Record<string, unknown>>) : [],
              dealers: Array.isArray(body.dealers) ? (body.dealers as Array<Record<string, unknown>>) : [],
              bookings: Array.isArray(body.bookings) ? (body.bookings as Array<Record<string, unknown>>) : [],
            };
            writeStore(seeded);
            return sendJson(res, 200, seeded);
          }
          return sendJson(res, 200, store);
        }

        // POST new order from mobile app
        if (req.method === 'POST' && url === '/__local-sync/orders') {
          const order = await readBody(req);
          if (!order.id) order.id = `ord-${Date.now()}`;
          store.orders = [order, ...store.orders.filter((o) => o.id !== order.id)];
          writeStore(store);
          return sendJson(res, 201, order);
        }

        // PATCH order status from admin panel
        if (req.method === 'PATCH' && url.startsWith('/__local-sync/orders/')) {
          const id = decodeURIComponent(url.replace('/__local-sync/orders/', ''));
          const patch = await readBody(req);
          store.orders = store.orders.map((o) => (o.id === id ? { ...o, ...patch } : o));
          writeStore(store);
          return sendJson(res, 200, { ok: true });
        }

        // POST new service booking from mobile app
        if (req.method === 'POST' && url === '/__local-sync/bookings') {
          const booking = await readBody(req);
          if (!booking.id) booking.id = `srv-${Date.now()}`;
          store.bookings = [booking, ...store.bookings.filter((b) => b.id !== booking.id)];
          writeStore(store);
          return sendJson(res, 201, booking);
        }

        // PATCH service booking from admin panel
        if (req.method === 'PATCH' && url.startsWith('/__local-sync/bookings/')) {
          const id = decodeURIComponent(url.replace('/__local-sync/bookings/', ''));
          const patch = await readBody(req);
          store.bookings = store.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b));
          writeStore(store);
          return sendJson(res, 200, { ok: true });
        }

        // POST dealer registration from mobile app
        if (req.method === 'POST' && url === '/__local-sync/dealers') {
          const dealer = await readBody(req);
          if (dealer.role === 'dealer' && dealer.uid) {
            store.dealers = [dealer, ...store.dealers.filter((d) => d.uid !== dealer.uid)];
            writeStore(store);
          }
          return sendJson(res, 201, dealer);
        }

        // PATCH dealer approval status from admin panel
        if (req.method === 'PATCH' && url.startsWith('/__local-sync/dealers/')) {
          const uid = decodeURIComponent(url.replace('/__local-sync/dealers/', ''));
          const patch = await readBody(req);
          store.dealers = store.dealers.map((d) => (d.uid === uid ? { ...d, ...patch } : d));
          writeStore(store);
          return sendJson(res, 200, { ok: true });
        }

        return sendJson(res, 404, { error: 'Unknown sync endpoint' });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localSyncPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
