import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowLeft, CreditCard, MapPin, Search, Banknote, ShieldCheck } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import {
  getMapPreviewUrl,
  searchAddresses,
  type GeocodedAddress,
} from '../services/location';
import { processRazorpayTestPayment } from '../services/razorpay';
import { createOrder } from '../services/store';
import {
  sendOrderEmailViaEmailJS,
  sendOrderSmsViaTextBee,
  triggerLocalOrderNotification,
} from '../services/notifications';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<MainStackParamList, 'Checkout'>;

export function CheckoutScreen({ route, navigation }: Props) {
  const { discount = 0, referralCode = '' } = route.params || {};
  const { colors } = useTheme();
  const { user, isDealer } = useAuth();
  const { subtotal, toOrderItems, clearCart } = useCart();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodedAddress[]>([]);
  const [searching, setSearching] = useState(false);

  const [line1, setLine1] = useState('Flat 402, Greenview Heights, Indiranagar');
  const [city, setCity] = useState('Bengaluru');
  const [stateName, setStateName] = useState('Karnataka');
  const [pincode, setPincode] = useState('560038');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>({
    lat: 12.9716,
    lng: 77.6412,
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay_test' | 'cod'>('razorpay_test');
  const [placing, setPlacing] = useState(false);

  const total = Math.max(0, subtotal - discount);
  const mapPreview = coords ? getMapPreviewUrl(coords.lat, coords.lng) : null;

  const handleSearch = async () => {
    if (query.trim().length < 3) return;
    setSearching(true);
    try {
      const found = await searchAddresses(query);
      setResults(found);
      if (found.length === 0) Alert.alert('No results', 'Try searching a landmark, area, or city.');
    } catch {
      Alert.alert('Location lookup failed', 'You can enter your delivery address manually below.');
    } finally {
      setSearching(false);
    }
  };

  const selectAddress = (a: GeocodedAddress) => {
    setLine1(a.line1);
    setCity(a.city);
    setStateName(a.state);
    setPincode(a.pincode);
    setCoords({ lat: a.lat, lng: a.lng });
    setResults([]);
    setQuery('');
  };

  const handlePlaceOrder = async () => {
    if (!user) return;
    if (!line1.trim() || !city.trim() || !pincode.trim()) {
      Alert.alert('Address required', 'Please enter a complete delivery address.');
      return;
    }

    setPlacing(true);
    try {
      const orderNumber = `ANV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      let paymentId: string | undefined;
      let paymentStatus: 'paid' | 'pending' = 'pending';

      if (paymentMethod === 'razorpay_test') {
        const res = await processRazorpayTestPayment({
          amountINR: total,
          orderNumber,
          userName: user.name,
          userEmail: user.email,
          userPhone: user.phone,
        });
        if (!res.success) throw new Error('Payment cancelled');
        paymentId = res.paymentId;
        paymentStatus = 'paid';
      }

      const now = new Date().toISOString();
      await createOrder({
        orderNumber,
        userId: user.uid,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone,
        role: isDealer ? 'dealer' : 'customer',
        ...(user.businessName ? { businessName: user.businessName } : {}),
        items: toOrderItems(),
        subtotal,
        discount,
        ...(referralCode ? { referralCodeUsed: referralCode } : {}),
        deliveryFee: 0,
        total,
        paymentMethod,
        ...(paymentId ? { paymentId } : {}),
        paymentStatus,
        status: 'placed',
        address: {
          label: isDealer ? 'Warehouse / Shop' : 'Home',
          line1: line1.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
          ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
        },
        createdAt: now,
        updatedAt: now,
      });

      // Fire FCM local alert + optional EmailJS + TextBee SMS (non-blocking)
      triggerLocalOrderNotification(
        `Order ${orderNumber} Confirmed`,
        `Your ${isDealer ? 'bulk ' : ''}order for ${formatINR(total)} is now live!`
      );
      sendOrderEmailViaEmailJS({
        toEmail: user.email,
        toName: user.name,
        orderNumber,
        totalAmount: formatINR(total),
      }).catch(() => {});
      sendOrderSmsViaTextBee({
        phone: user.phone,
        message: `AquaNova Pure: Order ${orderNumber} (${formatINR(total)}) confirmed. Track status in app.`,
      }).catch(() => {});

      clearCart();
      Alert.alert(
        'Order Placed!',
        `Order ${orderNumber} is synced with the Admin Panel & Firestore.\n${
          paymentId ? `Payment ID: ${paymentId}` : 'Payment Mode: Cash on Delivery'
        }`,
        [{ text: 'View Orders', onPress: () => navigation.navigate('Tabs', { screen: 'Orders' }) }]
      );
    } catch (err) {
      Alert.alert('Checkout error', err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Free OpenStreetMap Address Search */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <MapPin size={16} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Delivery Location (OpenStreetMap)
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search area, street, or pincode..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { flex: 1, backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            />
            <Pressable onPress={handleSearch} style={[styles.searchBtn, { backgroundColor: colors.primary }]}>
              {searching ? <ActivityIndicator color="#fff" size="small" /> : <Search size={18} color="#fff" />}
            </Pressable>
          </View>

          {results.map((r, i) => (
            <Pressable
              key={i}
              onPress={() => selectAddress(r)}
              style={[styles.resultItem, { borderBottomColor: colors.border }]}
            >
              <Text numberOfLines={2} style={{ color: colors.text, fontSize: 12 }}>
                {r.displayName}
              </Text>
            </Pressable>
          ))}

          {mapPreview && (
            <Image source={{ uri: mapPreview }} style={styles.mapPreview} resizeMode="cover" />
          )}

          {coords && (
            <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 8 }}>
              Pinned Coordinates: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </Text>
          )}

          <TextInput
            value={line1}
            onChangeText={setLine1}
            placeholder="Street / House / Flat"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { marginTop: 10, backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
          />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { flex: 1, backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            />
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              placeholder="Pincode"
              keyboardType="number-pad"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { width: 110, backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            />
          </View>
        </View>

        {/* Payment Method */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 10 }]}>Payment Method</Text>

          <Pressable
            onPress={() => setPaymentMethod('razorpay_test')}
            style={[
              styles.payOption,
              {
                borderColor: paymentMethod === 'razorpay_test' ? colors.primary : colors.border,
                backgroundColor: paymentMethod === 'razorpay_test' ? colors.primarySoft : colors.surface,
              },
            ]}
          >
            <CreditCard size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.text, fontSize: 13 }}>
                Razorpay Test Mode (UPI / Cards / NetBanking)
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                Uses rzp_test_ flow — zero real charge or KYC required
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setPaymentMethod('cod')}
            style={[
              styles.payOption,
              {
                marginTop: 8,
                borderColor: paymentMethod === 'cod' ? colors.primary : colors.border,
                backgroundColor: paymentMethod === 'cod' ? colors.primarySoft : colors.surface,
              },
            ]}
          >
            <Banknote size={20} color={colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.text, fontSize: 13 }}>
                Cash on Delivery
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                Pay on installation or dispatch arrival
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Order Total */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.textMuted }}>Amount Payable</Text>
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>
              {formatINR(total)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <ShieldCheck size={14} color={colors.success} />
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              Syncs instantly to Firestore & triggers EmailJS / TextBee / Push alerts
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Pressable
          disabled={placing}
          onPress={handlePlaceOrder}
          style={[styles.payBtn, { backgroundColor: isDealer ? colors.accent : colors.primary }]}
        >
          {placing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payBtnTxt}>
              {paymentMethod === 'razorpay_test'
                ? `Pay ${formatINR(total)} (Test Mode)`
                : `Place COD Order · ${formatINR(total)}`}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 19, fontWeight: '800' },
  scroll: { padding: 14, paddingBottom: 110, gap: 12 },
  card: { borderRadius: 18, borderWidth: 1, padding: 15 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  cardTitle: { fontSize: 14, fontWeight: '800' },
  input: { borderWidth: 1, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  searchBtn: { width: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  resultItem: { paddingVertical: 9, borderBottomWidth: 1 },
  mapPreview: { width: '100%', height: 140, borderRadius: 12, marginTop: 10 },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 13,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 14, paddingBottom: 22, borderTopWidth: 1 },
  payBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  payBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
