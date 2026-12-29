/**
 * Seeds Firestore with all 55 AquaNova products plus sample dealer profiles,
 * orders, and service bookings using Firebase Client SDK (or Admin SDK).
 *
 * Prerequisites:
 *   1. npm install firebase (run from admin/ or install globally)
 *   2. Set FIREBASE_* env vars (see admin/.env.example)
 *   3. Temporarily allow writes in firestore.rules OR use a service account.
 *
 * Usage:
 *   node scripts/seed-firestore.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

// Load firebase SDK from admin/node_modules if available
let initializeApp, getFirestore, doc, setDoc;
try {
  ({ initializeApp } = require(path.join(root, 'admin/node_modules/firebase/app')));
  ({ getFirestore, doc, setDoc } = require(path.join(root, 'admin/node_modules/firebase/firestore')));
} catch {
  console.error('Install dependencies in admin/ first: cd admin && npm install');
  process.exit(1);
}

const config = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID || process.env.FIREBASE_APP_ID,
};

if (!config.apiKey || !config.projectId) {
  console.error('Missing Firebase environment variables. Export VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID, etc.');
  process.exit(1);
}

const app = initializeApp(config);
const db = getFirestore(app);

const products = JSON.parse(fs.readFileSync(path.join(root, 'shared/products.json'), 'utf8'));
const remoteImagesPath = path.join(root, 'shared/image-urls.json');
const remoteImages = fs.existsSync(remoteImagesPath)
  ? JSON.parse(fs.readFileSync(remoteImagesPath, 'utf8'))
  : {};

console.log(`Seeding ${products.length} products into Firestore project "${config.projectId}"...`);
for (const p of products) {
  const imageUrl = remoteImages[p.imageKey] || p.imageUrl;
  await setDoc(doc(db, 'products', p.id), { ...p, imageUrl });
}

// Seed sample dealers & orders for immediate admin visualization
const sampleUsers = [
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
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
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
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
];

for (const u of sampleUsers) {
  await setDoc(doc(db, 'users', u.uid), u);
}

const sampleBookings = [
  {
    id: 'srv-1001',
    ticketNumber: 'SRV-2026-1001',
    userId: 'cust-demo-01',
    userName: 'Ananya Verma',
    userPhone: '+91 98111 22334',
    serviceType: 'Installation',
    productModel: 'AquaPure Pro 8L RO+UV+UF',
    preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    timeSlot: '10:00 AM - 12:00 PM',
    address: 'Flat 402, Greenview Heights, Indiranagar, Bengaluru 560038',
    issueNotes: 'New kitchen wall-mount installation needed near sink inlet.',
    status: 'requested',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

for (const b of sampleBookings) {
  await setDoc(doc(db, 'serviceBookings', b.id), b);
}

console.log('Done! Seeded products, sample dealers, and sample service booking.');
process.exit(0);
