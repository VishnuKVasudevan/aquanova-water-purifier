import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Search, SlidersHorizontal, Store, Sparkles } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { CATALOG, CATEGORIES } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import type { Product, ProductCategory } from '../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../navigation/AppNavigator';
import { useNavigation } from '@react-navigation/native';

export function CatalogScreen() {
  const { colors } = useTheme();
  const { user, isDealer } = useAuth();
  const { addToCart } = useCart();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState<'featured' | 'low' | 'high'>('featured');

  const products = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = CATALOG.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });
    const priceKey = (p: Product) => (isDealer ? p.dealerPrice : p.retailPrice);
    if (sortAsc === 'low') list = [...list].sort((a, b) => priceKey(a) - priceKey(b));
    if (sortAsc === 'high') list = [...list].sort((a, b) => priceKey(b) - priceKey(a));
    return list;
  }, [category, search, sortAsc, isDealer]);

  const cycleSort = () => {
    setSortAsc((s) => (s === 'featured' ? 'low' : s === 'low' ? 'high' : 'featured'));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.greetRow}>
          <View>
            <Text style={[styles.greet, { color: colors.textMuted }]}>
              {isDealer ? 'Wholesale Dealer Portal' : `Hi, ${user?.name.split(' ')[0] || 'there'}`}
            </Text>
            <Text style={[styles.headline, { color: colors.text }]}>
              AquaNova Catalog ({products.length})
            </Text>
          </View>
          <View
            style={[
              styles.rolePill,
              { backgroundColor: isDealer ? colors.accentSoft : colors.primarySoft },
            ]}
          >
            {isDealer ? (
              <Store size={13} color={colors.accent} />
            ) : (
              <Sparkles size={13} color={colors.primary} />
            )}
            <Text
              style={[
                styles.rolePillTxt,
                { color: isDealer ? colors.accent : colors.primary },
              ]}
            >
              {isDealer ? 'DEALER' : 'RETAIL'}
            </Text>
          </View>
        </View>

        {/* Search + Sort */}
        <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Search size={16} color={colors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search purifiers, pumps, filters..."
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.text }]}
            />
          </View>
          <Pressable
            onPress={cycleSort}
            style={[styles.sortBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <SlidersHorizontal size={16} color={colors.primary} />
            <Text style={[styles.sortTxt, { color: colors.text }]}>
              {sortAsc === 'featured' ? 'Top' : sortAsc === 'low' ? '₹↑' : '₹↓'}
            </Text>
          </Pressable>
        </View>

        {/* Category Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? isDealer
                        ? colors.accent
                        : colors.primary
                      : colors.surface,
                    borderColor: active ? 'transparent' : colors.border,
                  },
                ]}
              >
                <Text style={[styles.chipTxt, { color: active ? '#fff' : colors.text }]}>{c}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {isDealer && (
        <View style={[styles.dealerBanner, { backgroundColor: colors.accentSoft }]}>
          <Text style={[styles.dealerBannerTxt, { color: colors.accent }]}>
            {user?.dealerStatus === 'approved'
              ? `Approved Partner · Bulk wholesale pricing active (28–38% off retail)`
              : `Account Status: ${(user?.dealerStatus || 'pending').toUpperCase()} · Previewing wholesale rates`}
          </Text>
        </View>
      )}

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { product: item })}
            onQuickAdd={() => {
              addToCart(item);
              Alert.alert(
                'Added to Cart',
                `${isDealer ? item.minDealerQty : 1} × ${item.name} added.`
              );
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 14, paddingBottom: 12, borderBottomWidth: 1 },
  greetRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  greet: { fontSize: 12, fontWeight: '600' },
  headline: { fontSize: 20, fontWeight: '800', marginTop: 1 },
  rolePill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  rolePillTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 13 },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  sortTxt: { fontSize: 12, fontWeight: '700' },
  chips: { gap: 8, paddingVertical: 2 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  chipTxt: { fontSize: 12, fontWeight: '700' },
  dealerBanner: { paddingHorizontal: 14, paddingVertical: 8 },
  dealerBannerTxt: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  list: { padding: 8, paddingBottom: 26 },
});
