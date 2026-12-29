import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { PackageCheck } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { subscribeUserOrders } from '../services/store';
import { formatINR } from '../data/products';
import type { Order } from '../types';

const STATUS_COLORS: Record<string, string> = {
  placed: '#0284c7',
  confirmed: '#6366f1',
  dispatched: '#d97706',
  delivered: '#059669',
  cancelled: '#e11d48',
};

export function OrdersScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeUserOrders(user.uid, setOrders);
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>My Orders</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          Live status updates synced from Admin Panel
        </Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.empty}>
          <PackageCheck size={52} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No orders yet</Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            Orders you place will appear here and sync automatically with Firestore & Admin.
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const stColor = STATUS_COLORS[item.status] || colors.primary;
            return (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.topRow}>
                  <Text style={[styles.orderNo, { color: colors.text }]}>{item.orderNumber}</Text>
                  <View style={[styles.badge, { backgroundColor: `${stColor}22` }]}>
                    <Text style={[styles.badgeTxt, { color: stColor }]}>
                      {item.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.meta, { color: colors.textMuted }]}>
                  {new Date(item.createdAt).toLocaleString('en-IN')} ·{' '}
                  {item.items.reduce((s, i) => s + i.quantity, 0)} unit(s)
                </Text>

                <View style={[styles.itemsList, { borderTopColor: colors.border }]}>
                  {item.items.map((line) => (
                    <Text key={line.productId} numberOfLines={1} style={[styles.lineTxt, { color: colors.text }]}>
                      {line.quantity}× {line.name}
                    </Text>
                  ))}
                </View>

                <View style={[styles.bottomRow, { borderTopColor: colors.border }]}>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>
                    {item.paymentMethod === 'razorpay_test' ? `Paid (${item.paymentId || 'Razorpay'})` : 'COD'}
                  </Text>
                  <Text style={[styles.total, { color: colors.text }]}>{formatINR(item.total)}</Text>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 52, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 14 },
  emptySub: { fontSize: 13, marginTop: 6, textAlign: 'center' },
  list: { padding: 14, gap: 12 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderNo: { fontSize: 14, fontWeight: '800' },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  badgeTxt: { fontSize: 10, fontWeight: '800' },
  meta: { fontSize: 11, marginTop: 4 },
  itemsList: { borderTopWidth: 1, marginTop: 10, paddingTop: 8, gap: 3 },
  lineTxt: { fontSize: 12, fontWeight: '500' },
  bottomRow: {
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: { fontSize: 16, fontWeight: '800' },
});
