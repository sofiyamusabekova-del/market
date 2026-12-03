import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { theme } from '../../src/theme';
import { ProductCard } from '../../src/components/ProductCard';
import { useMobileStore } from '../../src/store';
import { Search, SlidersHorizontal } from 'lucide-react-native';

const CATEGORIES = [
  { id: 'all', titleRu: 'Все товары', titleEn: 'All' },
  { id: 'smartphones', titleRu: 'Смартфоны', titleEn: 'Smartphones' },
  { id: 'laptops', titleRu: 'Ноутбуки', titleEn: 'Laptops' },
  { id: 'headphones', titleRu: 'Аудио', titleEn: 'Audio' },
  { id: 'watches', titleRu: 'Часы', titleEn: 'Watches' },
];

const MOCK_PRODUCTS = [
  {
    id: 'prod_1',
    slug: 'iphone-16-pro',
    title: { ru: 'Apple iPhone 16 Pro 256GB Titanium', en: 'Apple iPhone 16 Pro 256GB' },
    price: 15400000,
    categorySlug: 'smartphones',
    images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80'],
    rating: 4.9,
    reviewCount: 48,
    inStock: true,
    stockCount: 15,
    attributes: [],
    description: { ru: 'Флагманский смартфон', en: 'Flagship smartphone' },
  },
  {
    id: 'prod_2',
    slug: 'macbook-pro-16-m3-max',
    title: { ru: 'Apple MacBook Pro 16" M3 Max 36GB', en: 'Apple MacBook Pro 16" M3 Max' },
    price: 38900000,
    categorySlug: 'laptops',
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80'],
    rating: 5.0,
    reviewCount: 22,
    inStock: true,
    stockCount: 8,
    attributes: [],
    description: { ru: 'Мощный ноутбук для профессионалов', en: 'Pro laptop' },
  },
  {
    id: 'prod_3',
    slug: 'sony-wh-1000xm5',
    title: { ru: 'Sony WH-1000XM5 Wireless Noise Canceling', en: 'Sony WH-1000XM5 Headphones' },
    price: 4300000,
    categorySlug: 'headphones',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'],
    rating: 4.8,
    reviewCount: 39,
    inStock: true,
    stockCount: 12,
    attributes: [],
    description: { ru: 'Беспроводные наушники с ANC', en: 'Wireless ANC headphones' },
  },
  {
    id: 'prod_4',
    slug: 'apple-watch-ultra-2',
    title: { ru: 'Apple Watch Ultra 2 Titanium 49mm', en: 'Apple Watch Ultra 2' },
    price: 9800000,
    categorySlug: 'watches',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'],
    rating: 4.9,
    reviewCount: 17,
    inStock: true,
    stockCount: 5,
    attributes: [],
    description: { ru: 'Смарт-часы для экстремалов', en: 'Adventure smartwatch' },
  },
];

export default function MobileCatalogScreen() {
  const { locale, t } = useMobileStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filtered = MOCK_PRODUCTS.filter((p) => {
    const matchCategory = selectedCategory === 'all' || p.categorySlug === selectedCategory;
    const title = (p.title[locale] || p.title.ru).toLowerCase();
    const matchSearch = !search || title.includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Search size={18} color={theme.colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder={t.searchPlaceholder}
          placeholderTextColor={theme.colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Category Pills */}
      <View style={{ height: 44, marginVertical: theme.spacing.sm }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catPill, isActive && styles.catPillActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.catText, isActive && styles.catTextActive]}>
                  {locale === 'ru' ? cat.titleRu : cat.titleEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Product Grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <ProductCard product={item as any} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
    paddingHorizontal: theme.spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.colors.bgSecondary,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.sm,
  },
  catScroll: {
    gap: 8,
    alignItems: 'center',
  },
  catPill: {
    backgroundColor: theme.colors.bgElevated,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  catPillActive: {
    backgroundColor: theme.colors.accentPrimary,
    borderColor: theme.colors.accentPrimary,
  },
  catText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
  },
  catTextActive: {
    color: '#ffffff',
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  listContent: {
    paddingBottom: 20,
    paddingTop: 8,
  },
});
