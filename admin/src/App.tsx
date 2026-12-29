import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Orders } from './pages/Orders';
import { Dealers } from './pages/Dealers';
import { ServiceDesk } from './pages/ServiceDesk';
import { Catalog } from './pages/Catalog';
import {
  subscribeDealers,
  subscribeOrders,
  subscribeProducts,
  subscribeServiceBookings,
} from './lib/dataService';
import type { Order, Product, ServiceBooking, UserProfile } from './types';

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('aquanova_admin_dark') === '1');
  const [orders, setOrders] = useState<Order[]>([]);
  const [dealers, setDealers] = useState<UserProfile[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('aquanova_admin_dark', dark ? '1' : '0');
  }, [dark]);

  useEffect(() => {
    const u1 = subscribeOrders(setOrders);
    const u2 = subscribeDealers(setDealers);
    const u3 = subscribeServiceBookings(setBookings);
    const u4 = subscribeProducts(setProducts);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'placed').length;
  const pendingDealers = dealers.filter((d) => d.dealerStatus === 'pending').length;
  const openTickets = bookings.filter(
    (b) => b.status === 'requested' || b.status === 'scheduled' || b.status === 'in_progress'
  ).length;

  return (
    <BrowserRouter>
      <Layout
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        pendingOrders={pendingOrders}
        pendingDealers={pendingDealers}
        openTickets={openTickets}
      >
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                orders={orders}
                dealers={dealers}
                bookings={bookings}
                products={products}
              />
            }
          />
          <Route path="/orders" element={<Orders orders={orders} />} />
          <Route path="/dealers" element={<Dealers dealers={dealers} />} />
          <Route path="/service-desk" element={<ServiceDesk bookings={bookings} />} />
          <Route path="/catalog" element={<Catalog products={products} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
