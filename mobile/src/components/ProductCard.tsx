import React, { useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Plus, Star } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../data/products';
import { getProductImage } from '../data/productImages';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onQuickAdd: () => void;
}

export function ProductCard({ product, onPress, onQuickAdd }: ProductCardProps) {
  const { colors } = useTheme();
  const { isDealer } = useAuth();
  const scale = useRef(new Animated.Value(1)).current;

  const activePrice = isDealer ? product.dealerPrice : product.retailPrice;
  const strikePrice = isDealer ? product.retailPrice : product.mrp;
  const discountPct = Math.round(((strikePrice - activePrice) / strikePrice) * 100);

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.wrap, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={[styles.imageWrap, { backgroundColor: colors.surface }]}>
          <Image source={getProductImage(product.imageKey)} style={styles.image} resizeMode="cover" />
          <View
            style={[
              styles.badge,
              { backgroundColor: isDealer ? colors.accent : colors.primary },
            ]}
          >
            <Text style={styles.badgeText}>
              {isDealer ? `WHOLESALE -${discountPct}%` : `${discountPct}% OFF`}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <Text style={[styles.cat, { color: colors.textMuted }]}>{product.category}</Text>
            <View style={styles.rating}>
              <Star size={11} color="#f59e0b" fill="#f59e0b" />
              <Text style={[styles.ratingTxt, { color: colors.textMuted }]}>{product.rating}</Text>
            </View>
          </View>

          <Text numberOfLines={2} style={[styles.name, { color: colors.text }]}>
            {product.name}
          </Text>

          {isDealer && (
            <Text style={[styles.moq, { color: colors.accent }]}>
              MOQ: {product.minDealerQty} units
            </Text>
          )}

          <View style={styles.priceRow}>
            <View>
              <Text style={[styles.price, { color: colors.text }]}>{formatINR(activePrice)}</Text>
              <Text style={[styles.mrp, { color: colors.textMuted }]}>{formatINR(strikePrice)}</Text>
            </View>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onQuickAdd();
              }}
              style={[
                styles.addBtn,
                { backgroundColor: isDealer ? colors.accent : colors.primary },
              ]}
            >
              <Plus size={16} color="#fff" />
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, margin: 6 },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  imageWrap: { width: '100%', aspectRatio: 1, position: 'relative' },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 99,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.3 },
  body: { padding: 11 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingTxt: { fontSize: 10, fontWeight: '700' },
  name: { fontSize: 13, fontWeight: '700', marginTop: 4, minHeight: 34, lineHeight: 17 },
  moq: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  price: { fontSize: 15, fontWeight: '800' },
  mrp: { fontSize: 11, textDecorationLine: 'line-through' },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
