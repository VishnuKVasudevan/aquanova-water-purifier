import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { Order, ServiceBooking, UserProfile } from '../types';

const LS_ORDERS = 'aquanova_mobile_orders';
const LS_BOOKINGS = 'aquanova_mobile_bookings';
const LS_USERS = 'aquanova_mobile_users';

/**
 * Automatically resolves the PC's LAN IP from Expo's hostUri (same Wi-Fi),
 * so mobile orders sync straight to the Admin Panel dev server even without Firebase keys.
 */
function getLocalSyncBaseUrl(): string {
  const hostUri = Constants.expoConfig?.hostUri;
  const ip = hostUri ? hostUri.split(':')[0] : '192.168.0.104';
  return `http://${ip}:5173/__local-sync`;
}

type Listener = () => void;
const listeners = new Set<Listener>();
const emitLocal = () => listeners.forEach((fn) => fn());

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', profile.uid), profile, { merge: true });
    return;
  }
  const raw = await AsyncStorage.getItem(LS_USERS);
  const users: Record<string, UserProfile> = raw ? JSON.parse(raw) : {};
  users[profile.uid] = profile;
  await AsyncStorage.setItem(LS_USERS, JSON.stringify(users));

  if (profile.role === 'dealer') {
    fetch(`${getLocalSyncBaseUrl()}/dealers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    }).catch(() => {});
  }
}

export async function updateFcmToken(uid: string, fcmToken: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'users', uid), { fcmToken });
    return;
  }
}

export async function createOrder(order: Omit<Order, 'id'>): Promise<Order> {
  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'orders'), order);
    await addDoc(collection(db, 'notifications'), {
      userId: order.userId,
      title: `Order Placed (${order.orderNumber})`,
      body: `We received your order worth ₹${order.total.toLocaleString('en-IN')}.`,
      createdAt: order.createdAt,
      read: false,
    });
    return { id: ref.id, ...order };
  }

  let created: Order = { id: `ord-${Date.now()}`, ...order };

  // Push straight to Admin Panel local Wi-Fi sync bridge
  try {
    const res = await fetch(`${getLocalSyncBaseUrl()}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    });
    if (res.ok) {
      created = (await res.json()) as Order;
    }
  } catch {
    // Offline fallback: keep in AsyncStorage
  }

  const raw = await AsyncStorage.getItem(LS_ORDERS);
  const list: Order[] = raw ? JSON.parse(raw) : [];
  await AsyncStorage.setItem(
    LS_ORDERS,
    JSON.stringify([created, ...list.filter((o) => o.id !== created.id)])
  );
  emitLocal();
  return created;
}

export function subscribeUserOrders(
  userId: string,
  cb: (orders: Order[]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order));
    });
  }

  let cancelled = false;
  const load = async () => {
    try {
      const res = await fetch(`${getLocalSyncBaseUrl()}/state`);
      if (res.ok) {
        const data = (await res.json()) as { orders?: Order[] };
        if (Array.isArray(data.orders) && !cancelled) {
          cb(data.orders.filter((o) => o.userId === userId));
          return;
        }
      }
    } catch {
      // Offline fallback below
    }
    const raw = await AsyncStorage.getItem(LS_ORDERS);
    const list: Order[] = raw ? JSON.parse(raw) : [];
    if (!cancelled) cb(list.filter((o) => o.userId === userId));
  };
  load();
  const timer = setInterval(load, 2000);
  listeners.add(load);
  return () => {
    cancelled = true;
    clearInterval(timer);
    listeners.delete(load);
  };
}

export async function createServiceBooking(
  booking: Omit<ServiceBooking, 'id'>
): Promise<ServiceBooking> {
  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'serviceBookings'), booking);
    return { id: ref.id, ...booking };
  }

  let created: ServiceBooking = { id: `srv-${Date.now()}`, ...booking };

  try {
    const res = await fetch(`${getLocalSyncBaseUrl()}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    });
    if (res.ok) {
      created = (await res.json()) as ServiceBooking;
    }
  } catch {
    // Offline fallback
  }

  const raw = await AsyncStorage.getItem(LS_BOOKINGS);
  const list: ServiceBooking[] = raw ? JSON.parse(raw) : [];
  await AsyncStorage.setItem(
    LS_BOOKINGS,
    JSON.stringify([created, ...list.filter((b) => b.id !== created.id)])
  );
  emitLocal();
  return created;
}

export function subscribeUserBookings(
  userId: string,
  cb: (bookings: ServiceBooking[]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'serviceBookings'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ServiceBooking));
    });
  }

  let cancelled = false;
  const load = async () => {
    try {
      const res = await fetch(`${getLocalSyncBaseUrl()}/state`);
      if (res.ok) {
        const data = (await res.json()) as { bookings?: ServiceBooking[] };
        if (Array.isArray(data.bookings) && !cancelled) {
          cb(data.bookings.filter((b) => b.userId === userId));
          return;
        }
      }
    } catch {
      // Offline fallback below
    }
    const raw = await AsyncStorage.getItem(LS_BOOKINGS);
    const list: ServiceBooking[] = raw ? JSON.parse(raw) : [];
    if (!cancelled) cb(list.filter((b) => b.userId === userId));
  };
  load();
  const timer = setInterval(load, 2500);
  listeners.add(load);
  return () => {
    cancelled = true;
    clearInterval(timer);
    listeners.delete(load);
  };
}
