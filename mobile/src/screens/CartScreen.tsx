import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Minus, Plus, ShoppingBag, Trash2, Tag } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import { getProductImage } from '../data/productImages';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../navigation/AppNavigator';

export function CartScreen() {
  const { colors } = useTheme();
  const { isDealer } = useAuth();
  const { items, subtotal, wholesaleSavings, unitPriceFor, updateQty, removeItem } = useCart();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState('');

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    if (code === 'PURE500' || code.length >= 6) {
      setDiscount(Math.min(500, Math.round(subtotal * 0.1)));
      setAppliedCode(code);
    }
  };

  if (items.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.bg }]}>
        <ShoppingBag size={52} color={colors.textMuted} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Your cart is empty</Text>
        <Text style={[styles.emptySub, { color: colors.textMuted }]}>
          Explore 55+ water purifiers, dispensers, pumps, filters & spares.
        </Text>
      </View>
    );
  }

  const grandTotal = Math.max(0, subtotal - discount);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isDealer ? 'Bulk Order Cart' : 'Shopping Cart'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {isDealer && wholesaleSavings > 0 && (
          <View style={[styles.savingsBox, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.savingsTxt, { color: colors.accent }]}>
              You are saving {formatINR(wholesaleSavings)} vs. retail pricing!
            </Text>
          </View>
        )}

        {items.map(({ product, quantity }) => {
          const unit = unitPriceFor(product);
          return (
            <View
              key={product.id}
              style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Image source={getProductImage(product.imageKey)} style={styles.thumb} />
              <View style={styles.itemBody}>
                <Text numberOfLines={2} style={[styles.itemName, { color: colors.text }]}>
                  {product.name}
                </Text>
                <Text style={[styles.itemMeta, { color: colors.textMuted }]}>
                  {formatINR(unit)} each · {product.sku}
                </Text>
                <View style={styles.itemFooter}>
                  <View style={[styles.stepper, { backgroundColor: colors.surface }]}>
                    <Pressable onPress={() => updateQty(product.id, quantity - 1)} style={styles.sBtn}>
                      <Minus size={14} color={colors.text} />
                    </Pressable>
                    <Text style={[styles.qty, { color: colors.text }]}>{quantity}</Text>
                    <Pressable onPress={() => updateQty(product.id, quantity + 1)} style={styles.sBtn}>
                      <Plus size={14} color={colors.text} />
                    </Pressable>
                  </View>
                  <Text style={[styles.lineTotal, { color: colors.text }]}>
                    {formatINR(unit * quantity)}
                  </Text>
                  <Pressable onPress={() => removeItem(product.id)}>
                    <Trash2 size={18} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}

        {/* Referral / Promo Code */}
        <View style={[styles.couponCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Tag size={15} color={colors.primary} />
            <Text style={[styles.couponTitle, { color: colors.text }]}>Referral / Promo Code</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={coupon}
              onChangeText={setCoupon}
              placeholder="Try PURE500"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              style={[
                styles.couponInput,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
            />
            <Pressable onPress={applyCoupon} style={[styles.applyBtn, { backgroundColor: colors.primary }]}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Apply</Text>
            </Pressable>
          </View>
          {appliedCode ? (
            <Text style={{ color: colors.success, fontSize: 12, fontWeight: '600', marginTop: 6 }}>
              Applied {appliedCode} — saving {formatINR(discount)}
            </Text>
          ) : null}
        </View>

        {/* Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sumRow}>
            <Text style={{ color: colors.textMuted }}>Subtotal</Text>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{formatINR(subtotal)}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.sumRow}>
              <Text style={{ color: colors.success }}>Discount ({appliedCode})</Text>
              <Text style={{ color: colors.success, fontWeight: '700' }}>-{formatINR(discount)}</Text>
            </View>
          )}
          <View style={styles.sumRow}>
            <Text style={{ color: colors.textMuted }}>Delivery</Text>
            <Text style={{ color: colors.success, fontWeight: '700' }}>FREE</Text>
          </View>
          <View style={[styles.sumRow, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Total</Text>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
              {formatINR(grandTotal)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Pressable
          onPress={() => navigation.navigate('Checkout', { discount, referralCode: appliedCode })}
          style={[styles.checkoutBtn, { backgroundColor: isDealer ? colors.accent : colors.primary }]}
        >
          <Text style={styles.checkoutTxt}>Proceed to Checkout · {formatINR(grandTotal)}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 52, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 22, fontWeight: '800' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 14 },
  emptySub: { fontSize: 13, marginTop: 6, textAlign: 'center' },
  scroll: { padding: 14, paddingBottom: 110, gap: 12 },
  savingsBox: { padding: 10, borderRadius: 12 },
  savingsTxt: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  itemCard: { flexDirection: 'row', gap: 12, borderRadius: 16, borderWidth: 1, padding: 12 },
  thumb: { width: 78, height: 78, borderRadius: 12, backgroundColor: '#f1f5f9' },
  itemBody: { flex: 1, justifyContent: 'space-between' },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemMeta: { fontSize: 11, marginTop: 2 },
  itemFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 10 },
  sBtn: { paddingHorizontal: 9, paddingVertical: 6 },
  qty: { fontSize: 13, fontWeight: '800', minWidth: 20, textAlign: 'center' },
  lineTotal: { fontSize: 14, fontWeight: '800' },
  couponCard: { borderRadius: 16, borderWidth: 1, padding: 14 },
  couponTitle: { fontSize: 13, fontWeight: '700' },
  couponInput: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13 },
  applyBtn: { paddingHorizontal: 18, borderRadius: 10, justifyContent: 'center' },
  summaryCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalRow: { borderTopWidth: 1, paddingTop: 10, marginTop: 4 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 14, paddingBottom: 22, borderTopWidth: 1 },
  checkoutBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  checkoutTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
