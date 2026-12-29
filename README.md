# AquaNova Pure — Full-Stack Water Purifier E-Commerce, Admin Panel & AI Automation

A full-stack B2C/B2B e-commerce platform for water purifiers, dispensers, pumps, filters, and genuine spares — engineered end-to-end on a **zero-cost cloud stack** (Firebase Spark, Vercel, OpenStreetMap, Cloudinary/ImgBB, GitHub Actions, n8n, and WAHA).

## Architecture

```
aquanova-water-purifier/
├── mobile/          # Expo (React Native + TypeScript) — Customer & Dealer Android App
├── admin/           # Vite + React + TypeScript + Tailwind v4 — Live Admin Panel (Vercel)
├── automation/      # Daily AI Social Poster (n8n + WAHA Docker & standalone Node script)
├── .github/         # GitHub Actions daily cron workflow (cloud alternative to Docker)
├── shared/          # 55-item product catalog JSON & shared TypeScript types
├── scripts/         # Catalog generator, Firestore seeder & ImgBB/Cloudinary uploader
├── firestore.rules  # Role-based Firestore security rules (customer, dealer, admin)
└── firestore.indexes.json
```

## Key Features

| Module | Highlights |
| --- | --- |
| **55-Item Catalog** | Purifiers (15), Dispensers (10), Pumps (10), Filters (10), and Spares (10) with studio product imagery (`admin/public/products/` & `mobile/assets/products/`). |
| **Customer App** | Search, category filter, price sort, tap-to-zoom lightbox, cart, referral codes (`PURE500`), OpenStreetMap checkout, Razorpay Test Mode, live order tracking, doorstep service booking, dark mode, push notifications. |
| **Dealer (B2B) Portal** | Separate dealer login/registration with business name & GSTIN, **28–38% wholesale discounts**, MOQ bulk quantity steppers, savings summary, approval status badge, and bulk order history. |
| **Admin Panel (Vercel)** | Real-time KPI dashboard with Recharts analytics, Orders management (status changes sync live to the mobile app), Dealer Approve/Reject workflow, Service Desk with technician assignment, and 55-item Catalog inspector. |
| **Firebase Realtime Sync** | Firebase Auth + Firestore `onSnapshot` listeners + FCM push alert hooks + role-based `firestore.rules`. Automatically runs in local Demo Mode when `.env` keys aren't configured. |
| **Zero-Cost Integrations** | OpenStreetMap Nominatim geocoding, optional Geoapify static map preview, Razorpay Test Mode (`rzp_test_`), EmailJS (email), and TextBee (SMS). |
| **AI Social Automation** | Daily automated Instagram post with AI-generated image (Hugging Face FLUX) + AI caption & hashtags (Gemini / Groq) + ImgBB/Cloudinary + Meta Graph API. Optional WhatsApp Status posting via **WAHA**. |

## Quick Start

### 1. Admin Panel (Run Locally & Deploy to Vercel)
```bash
cd admin
cp .env.example .env      # add Firebase keys (optional for Demo Mode)
npm install
npm run dev               # http://localhost:5173
```
**Vercel Deployment:** Import the repo on Vercel, set **Root Directory** to `admin`, add `VITE_FIREBASE_*` environment variables, and deploy (`admin/vercel.json` handles SPA routing).

### 2. Mobile App (Android via Expo Go)
```bash
cd mobile
cp .env.example .env      # add Firebase, Razorpay test, EmailJS & TextBee keys
npm install --legacy-peer-deps
npx expo start            # Scan QR with Expo Go on Android, or press 'w' for web
```

### 3. Seed Firestore (55 products + sample dealers/service tickets)
```bash
# Optionally upload studio images to ImgBB/Cloudinary first:
IMGBB_API_KEY=xxx node scripts/upload-images.mjs

# Seed Firestore:
node scripts/seed-firestore.mjs
```

### 4. Daily AI Social Automation
See [automation/README.md](automation/README.md).
```bash
# Local dry-run (no API keys required):
node automation/daily-poster.mjs --dry-run
```

## Demo Walkthrough Flow
1. Open the **Mobile App** (Customer or Dealer), **Admin Panel** (Vercel live URL), and **Firebase Console → Firestore** side by side.
2. Place an order in the Mobile App (using Razorpay Test Mode).
3. Watch the order appear automatically in the Admin Panel and Firestore `orders` collection.
4. Update the order status (e.g., `placed → confirmed`) in Admin Panel and watch it sync back to the Mobile App's Orders tab.
