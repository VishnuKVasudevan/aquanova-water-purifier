import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  addDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import catalogData from '../data/products.json';
import type {
  DealerStatus,
  Order,
  OrderStatus,
  Product,
  ServiceBooking,
  ServiceStatus,
  UserProfile,
} from '../types';

export const initialCatalog: Product[] = catalogData as unknown as Product[];

const SEED_ORDERS: Order[] = [
  {
    id: 'ord-demo-1001',
    orderNumber: 'ANV-2026-1001',
    userId: 'cust-demo-01',
    userName: 'Ananya Verma',
    userEmail: 'ananya.verma@example.com',
    userPhone: '+91 98111 22334',
    role: 'customer',
    items: [
      {
        productId: 'prod-001',
        sku: 'ANV-PUR-001',
        name: 'AquaPure Pro 8L RO+UV+UF',
        category: 'Purifiers',
        imageKey: 'ro-purifier-white',
        imageUrl: '/products/ro-purifier-white.jpg',
        quantity: 1,
        unitPrice: 13499,
        totalPrice: 13499,
      },
    ],
    subtotal: 13499,
    discount: 500,
    referralCodeUsed: 'PURE500',
    deliveryFee: 0,
    total: 12999,
    paymentMethod: 'razorpay_test',
    paymentId: 'pay_Q1xK8mR2p9Lz01',
    paymentStatus: 'paid',
    status: 'placed',
    address: {
      label: 'Home',
      line1: 'Flat 402, Greenview Heights, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      lat: 12.9716,
      lng: 77.6412,
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'ord-demo-1002',
    orderNumber: 'ANV-2026-1002',
    userId: 'dealer-pure-care',
    userName: 'Meera Nair',
    userEmail: 'meera@purecaretraders.in',
    userPhone: '+91 98450 77821',
    role: 'dealer',
    businessName: 'PureCare Water Solutions',
    items: [
      {
        productId: 'prod-003',
        sku: 'ANV-PUR-003',
        name: 'AquaNova Copper+ Alkaline 9L RO',
        category: 'Purifiers',
        imageKey: 'alkaline-purifier',
        imageUrl: '/products/alkaline-purifier.jpg',
        quantity: 4,
        unitPrice: 12799,
        totalPrice: 51196,
      },
      {
        productId: 'prod-036',
        sku: 'ANV-FLT-001',
        name: '3-Stage Sediment + Carbon Filter Set',
        category: 'Filters',
        imageKey: 'sediment-carbon-filters',
        imageUrl: '/products/sediment-carbon-filters.png',
        quantity: 12,
        unitPrice: 629,
        totalPrice: 7548,
      },
    ],
    subtotal: 58744,
    discount: 0,
    deliveryFee: 0,
    total: 58744,
    paymentMethod: 'razorpay_test',
    paymentId: 'pay_Q1xJ4vK8n2Wp44',
    paymentStatus: 'paid',
    status: 'confirmed',
    address: {
      label: 'Warehouse',
      line1: 'Plot 18, Peenya Industrial Area Phase 2',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560058',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'ord-demo-1003',
    orderNumber: 'ANV-2026-1003',
    userId: 'cust-demo-02',
    userName: 'Siddharth Menon',
    userEmail: 'siddharth.m@example.com',
    userPhone: '+91 97654 11220',
    role: 'customer',
    items: [
      {
        productId: 'prod-016',
        sku: 'ANV-DSP-001',
        name: 'FrostFlow Standing Hot/Cold Dispenser',
        category: 'Dispensers',
        imageKey: 'water-dispenser-floor',
        imageUrl: '/products/water-dispenser-floor.jpg',
        quantity: 1,
        unitPrice: 10499,
        totalPrice: 10499,
      },
    ],
    subtotal: 10499,
    discount: 0,
    deliveryFee: 0,
    total: 10499,
    paymentMethod: 'razorpay_test',
    paymentId: 'pay_Q1wB9nL1x8Qs77',
    paymentStatus: 'paid',
    status: 'dispatched',
    address: {
      label: 'Office',
      line1: 'Unit 205, Cyber Park, Baner Road',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411045',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    id: 'ord-demo-1004',
    orderNumber: 'ANV-2026-1004',
    userId: 'dealer-aqua-hub',
    userName: 'Rajesh Sharma',
    userEmail: 'rajesh@aquahubindia.in',
    userPhone: '+91 98201 44512',
    role: 'dealer',
    businessName: 'AquaHub Distributors Pvt Ltd',
    items: [
      {
        productId: 'prod-026',
        sku: 'ANV-PMP-001',
        name: 'AquaNova 100 GPD RO Booster Pump',
        category: 'Pumps',
        imageKey: 'booster-pump',
        imageUrl: '/products/booster-pump.jpg',
        quantity: 10,
        unitPrice: 1249,
        totalPrice: 12490,
      },
    ],
    subtotal: 12490,
    discount: 0,
    deliveryFee: 0,
    total: 12490,
    paymentMethod: 'razorpay_test',
    paymentId: 'pay_Q1uH3mZ7p4Kt19',
    paymentStatus: 'paid',
    status: 'delivered',
    address: {
      label: 'Shop',
      line1: 'Shop 7, Link Road Commercial Complex, Andheri West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400053',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },
];

const SEED_DEALERS: UserProfile[] = [
  {
    uid: 'dealer-aqua-hub',
    name: 'Rajesh Sharma',
    email: 'rajesh@aquahubindia.in',
    phone: '+91 98201 44512',
    role: 'dealer',
    dealerStatus: 'pending',
    businessName: 'AquaHub Distributors Pvt Ltd',
    gstNumber: '27AAECA1234F1Z5',
    referralCode: 'AQUAHUB10',
    referralCredits: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
  },
  {
    uid: 'dealer-metro-pure',
    name: 'Vikram Patel',
    email: 'vikram@metropure.co.in',
    phone: '+91 98791 33450',
    role: 'dealer',
    dealerStatus: 'pending',
    businessName: 'MetroPure Appliances',
    gstNumber: '24AADCM9012B1Z8',
    referralCode: 'METROPURE20',
    referralCredits: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
  },
  {
    uid: 'dealer-pure-care',
    name: 'Meera Nair',
    email: 'meera@purecaretraders.in',
    phone: '+91 98450 77821',
    role: 'dealer',
    dealerStatus: 'approved',
    businessName: 'PureCare Water Solutions',
    gstNumber: '29AABCP5678K1Z2',
    referralCode: 'PURECARE15',
    referralCredits: 1500,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
  },
  {
    uid: 'dealer-hydrolink',
    name: 'Karan Mehta',
    email: 'karan@hydrolink.example.com',
    phone: '+91 99100 55412',
    role: 'dealer',
    dealerStatus: 'rejected',
    businessName: 'HydroLink Enterprise',
    gstNumber: '07AABCH1122N1Z1',
    referralCode: 'HYDRO05',
    referralCredits: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
  },
];

const SEED_BOOKINGS: ServiceBooking[] = [
  {
    id: 'srv-demo-1001',
    ticketNumber: 'SRV-2026-1001',
    userId: 'cust-demo-01',
    userName: 'Ananya Verma',
    userPhone: '+91 98111 22334',
    serviceType: 'Installation',
    productModel: 'AquaPure Pro 8L RO+UV+UF',
    preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    timeSlot: '10:00 AM - 12:00 PM',
    address: 'Flat 402, Greenview Heights, Indiranagar, Bengaluru 560038',
    issueNotes: 'New wall-mount kitchen installation near sink inlet.',
    status: 'requested',
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
  },
  {
    id: 'srv-demo-1002',
    ticketNumber: 'SRV-2026-1002',
    userId: 'cust-demo-03',
    userName: 'Priya Kulkarni',
    userPhone: '+91 98230 99811',
    serviceType: 'Filter Replacement',
    productModel: 'AquaNova Copper+ Alkaline 9L RO',
    preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    timeSlot: '02:00 PM - 04:00 PM',
    address: 'B-12, Lotus Residency, Kothrud, Pune 411038',
    issueNotes: 'Annual sediment + carbon + alkaline cartridge replacement due.',
    status: 'scheduled',
    technicianName: 'Arjun Deshmukh',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    id: 'srv-demo-1003',
    ticketNumber: 'SRV-2026-1003',
    userId: 'cust-demo-04',
    userName: 'Rohan Joshi',
    userPhone: '+91 99580 12345',
    serviceType: 'RO Repair',
    productModel: 'AquaPure Edge Matte Black RO+UV',
    preferredDate: new Date().toISOString().slice(0, 10),
    timeSlot: '04:00 PM - 06:00 PM',
    address: 'House 19, Sector 62, Noida 201309',
    issueNotes: 'Low flow rate observed after power fluctuation.',
    status: 'in_progress',
    technicianName: 'Sandeep Kumar',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

// Simple demo state persisted in localStorage
const LS_KEYS = {
  orders: 'aquanova_demo_orders',
  dealers: 'aquanova_demo_dealers',
  bookings: 'aquanova_demo_bookings',
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('aquanova-demo-sync', { detail: { key } }));
}

let syncInitialized = false;
async function ensureLocalSyncSeeded() {
  if (syncInitialized) return;
  syncInitialized = true;
  try {
    await fetch('/__local-sync/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orders: SEED_ORDERS,
        dealers: SEED_DEALERS,
        bookings: SEED_BOOKINGS,
      }),
    });
  } catch {
    // Running on static Vercel build without dev server middleware
  }
}

async function fetchLocalSyncState(): Promise<{
  orders: Order[];
  dealers: UserProfile[];
  bookings: ServiceBooking[];
} | null> {
  try {
    await ensureLocalSyncSeeded();
    const res = await fetch('/__local-sync/state');
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !Array.isArray(data.orders)) return null;
    return data;
  } catch {
    return null;
  }
}

export function subscribeOrders(cb: (orders: Order[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order));
    });
  }
  const emit = async () => {
    const remote = await fetchLocalSyncState();
    if (remote) {
      cb(remote.orders);
      return;
    }
    cb(readLS<Order[]>(LS_KEYS.orders, SEED_ORDERS));
  };
  emit();
  const timer = window.setInterval(emit, 1500);
  const handler = () => emit();
  window.addEventListener('aquanova-demo-sync', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('aquanova-demo-sync', handler);
    window.removeEventListener('storage', handler);
  };
}

export function subscribeDealers(cb: (dealers: UserProfile[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'users'), where('role', '==', 'dealer'));
    return onSnapshot(q, (snap) => {
      const list = snap.docs
        .map((d) => ({ uid: d.id, ...d.data() }) as UserProfile)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      cb(list);
    });
  }
  const emit = async () => {
    const remote = await fetchLocalSyncState();
    if (remote) {
      cb(remote.dealers);
      return;
    }
    cb(readLS<UserProfile[]>(LS_KEYS.dealers, SEED_DEALERS));
  };
  emit();
  const timer = window.setInterval(emit, 2000);
  const handler = () => emit();
  window.addEventListener('aquanova-demo-sync', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('aquanova-demo-sync', handler);
    window.removeEventListener('storage', handler);
  };
}

export function subscribeServiceBookings(cb: (bookings: ServiceBooking[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'serviceBookings'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ServiceBooking));
    });
  }
  const emit = async () => {
    const remote = await fetchLocalSyncState();
    if (remote) {
      cb(remote.bookings);
      return;
    }
    cb(readLS<ServiceBooking[]>(LS_KEYS.bookings, SEED_BOOKINGS));
  };
  emit();
  const timer = window.setInterval(emit, 2000);
  const handler = () => emit();
  window.addEventListener('aquanova-demo-sync', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('aquanova-demo-sync', handler);
    window.removeEventListener('storage', handler);
  };
}

export function subscribeProducts(cb: (products: Product[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'products'));
    return onSnapshot(q, (snap) => {
      if (snap.empty) {
        cb(initialCatalog);
        return;
      }
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product));
    });
  }
  cb(initialCatalog);
  return () => {};
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, userId?: string) {
  const updatedAt = new Date().toISOString();
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'orders', orderId), { status, updatedAt });
    if (userId) {
      await addDoc(collection(db, 'notifications'), {
        userId,
        title: `Order ${status.toUpperCase()}`,
        body: `Your order status has been updated to ${status}.`,
        createdAt: updatedAt,
        read: false,
      });
    }
    return;
  }
  try {
    await fetch(`/__local-sync/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, updatedAt }),
    });
    window.dispatchEvent(new CustomEvent('aquanova-demo-sync', { detail: { key: LS_KEYS.orders } }));
    return;
  } catch {
    // Fallback to localStorage
  }
  const list = readLS<Order[]>(LS_KEYS.orders, SEED_ORDERS).map((o) =>
    o.id === orderId ? { ...o, status, updatedAt } : o
  );
  writeLS(LS_KEYS.orders, list);
}

export async function updateDealerStatus(uid: string, dealerStatus: DealerStatus) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'users', uid), { dealerStatus });
    await addDoc(collection(db, 'notifications'), {
      userId: uid,
      title: `Dealer Account ${dealerStatus === 'approved' ? 'Approved' : 'Updated'}`,
      body:
        dealerStatus === 'approved'
          ? 'Your wholesale dealer account is now active. Enjoy bulk pricing!'
          : `Your dealer application status is now: ${dealerStatus}.`,
      createdAt: new Date().toISOString(),
      read: false,
    });
    return;
  }
  try {
    await fetch(`/__local-sync/dealers/${encodeURIComponent(uid)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealerStatus }),
    });
    window.dispatchEvent(new CustomEvent('aquanova-demo-sync', { detail: { key: LS_KEYS.dealers } }));
    return;
  } catch {
    // Fallback to localStorage
  }
  const list = readLS<UserProfile[]>(LS_KEYS.dealers, SEED_DEALERS).map((d) =>
    d.uid === uid ? { ...d, dealerStatus } : d
  );
  writeLS(LS_KEYS.dealers, list);
}

export async function updateServiceBooking(
  bookingId: string,
  patch: { status?: ServiceStatus; technicianName?: string }
) {
  const updatedAt = new Date().toISOString();
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'serviceBookings', bookingId), { ...patch, updatedAt });
    return;
  }
  try {
    await fetch(`/__local-sync/bookings/${encodeURIComponent(bookingId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...patch, updatedAt }),
    });
    window.dispatchEvent(new CustomEvent('aquanova-demo-sync', { detail: { key: LS_KEYS.bookings } }));
    return;
  } catch {
    // Fallback to localStorage
  }
  const list = readLS<ServiceBooking[]>(LS_KEYS.bookings, SEED_BOOKINGS).map((b) =>
    b.id === bookingId ? { ...b, ...patch, updatedAt } : b
  );
  writeLS(LS_KEYS.bookings, list);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
