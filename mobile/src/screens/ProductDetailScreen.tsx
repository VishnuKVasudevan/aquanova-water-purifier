import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Check, Minus, Plus, Shield, Star, ZoomIn } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import { getProductImage } from '../data/productImages';
import { ImageLightbox } from '../components/ImageLightbox';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<MainStackParamList, 'ProductDetail'>;

export function ProductDetailScreen({ route, navigation }: Props) {
  const { product } = route.params;
  const { colors } = useTheme();
  const { isDealer } = useAuth();
  const { addToCart } = useCart();

  const minQty = isDealer ? product.minDealerQty : 1;
  const [qty, setQty] = useState(minQty);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const unitPrice = isDealer ? product.dealerPrice : product.retailPrice;
  const strikePrice = isDealer ? product.retailPrice : product.mrp;
  const savingsPct = Math.round(((strikePrice - unitPrice) / strikePrice) * 100);
  const imgSource = getProductImage(product.imageKey);

  const handleAdd = () => {
    addToCart(product, qty);
    Alert.alert('Added to Cart', `${qty} × ${product.name} added to your cart.`, [
      { text: 'Continue Shopping', style: 'cancel' },
      { text: 'Go to Cart', onPress: () => navigation.navigate('Tabs', { screen: 'Cart' }) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.imageWrap, { backgroundColor: colors.surface }]}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={20} color="#0f172a" />
          </Pressable>
          <Pressable onPress={() => setLightboxOpen(true)} style={styles.zoomHint}>
            <ZoomIn size={16} color="#fff" />
          </Pressable>
          <Pressable onPress={() => setLightboxOpen(true)} style={{ width: '100%', height: '100%' }}>
            <Image source={imgSource} style={styles.image} resizeMode="cover" />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sku, { color: colors.textMuted }]}>
              {product.category.toUpperCase()} · {product.sku}
            </Text>
            <View style={styles.rating}>
              <Star size={14} color="#f59e0b" fill="#f59e0b" />
              <Text style={[styles.ratingTxt, { color: colors.text }]}>
                {product.rating} ({product.reviewsCount})
              </Text>
            </View>
          </View>

          <Text style={[styles.name, { color: colors.text }]}>{product.name}</Text>
          <Text style={[styles.desc, { color: colors.textMuted }]}>{product.description}</Text>

          {/* Pricing Card */}
          <View style={[styles.priceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.text }]}>{formatINR(unitPrice)}</Text>
              <Text style={[styles.strike, { color: colors.textMuted }]}>{formatINR(strikePrice)}</Text>
              <View
                style={[
                  styles.offPill,
                  { backgroundColor: isDealer ? colors.accentSoft : colors.successSoft },
                ]}
              >
                <Text
                  style={[
                    styles.offTxt,
                    { color: isDealer ? colors.accent : colors.success },
                  ]}
                >
                  {isDealer ? `DEALER -${savingsPct}%` : `SAVE ${savingsPct}%`}
                </Text>
              </View>
            </View>
            <View style={styles.trustRow}>
              <Shield size={14} color={colors.success} />
              <Text style={[styles.trustTxt, { color: colors.textMuted }]}>
                {product.warranty} Warranty · {product.stock} in stock
                {isDealer ? ` · Min Order: ${minQty} units` : ''}
              </Text>
            </View>
          </View>

          {/* Specs Table */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Technical Specifications</Text>
          <View style={[styles.specsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {Object.entries(product.specs).map(([key, val], idx) => (
              <View
                key={key}
                style={[
                  styles.specRow,
                  idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                ]}
              >
                <Text style={[styles.specKey, { color: colors.textMuted }]}>{key}</Text>
                <Text style={[styles.specVal, { color: colors.text }]}>{val}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View style={[styles.stepper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable
            onPress={() => setQty((q) => Math.max(minQty, q - 1))}
            style={styles.stepBtn}
          >
            <Minus size={16} color={colors.text} />
          </Pressable>
          <Text style={[styles.qtyTxt, { color: colors.text }]}>{qty}</Text>
          <Pressable onPress={() => setQty((q) => q + 1)} style={styles.stepBtn}>
            <Plus size={16} color={colors.text} />
          </Pressable>
        </View>

        <Pressable
          onPress={handleAdd}
          style={[
            styles.ctaBtn,
            { backgroundColor: isDealer ? colors.accent : colors.primary },
          ]}
        >
          <Check size={18} color="#fff" />
          <Text style={styles.ctaTxt}>Add · {formatINR(unitPrice * qty)}</Text>
        </Pressable>
      </View>

      <ImageLightbox
        visible={lightboxOpen}
        source={imgSource}
        title={product.name}
        onClose={() => setLightboxOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 100 },
  imageWrap: { width: '100%', aspectRatio: 1, position: 'relative' },
  image: { width: '100%', height: '100%' },
  backBtn: {
    position: 'absolute',
    top: 48,
    left: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomHint: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(15,23,42,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 18 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sku: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingTxt: { fontSize: 12, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '800', marginTop: 6 },
  desc: { fontSize: 13, lineHeight: 20, marginTop: 8 },
  priceCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginTop: 16 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  price: { fontSize: 24, fontWeight: '800' },
  strike: { fontSize: 14, textDecorationLine: 'line-through' },
  offPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99 },
  offTxt: { fontSize: 10, fontWeight: '800' },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  trustTxt: { fontSize: 12, fontWeight: '500' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 22, marginBottom: 10 },
  specsCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 11 },
  specKey: { fontSize: 13, fontWeight: '600' },
  specVal: { fontSize: 13, fontWeight: '700', maxWidth: '58%', textAlign: 'right' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 4,
    height: 48,
  },
  stepBtn: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  qtyTxt: { minWidth: 26, textAlign: 'center', fontSize: 15, fontWeight: '800' },
  ctaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    height: 48,
  },
  ctaTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
