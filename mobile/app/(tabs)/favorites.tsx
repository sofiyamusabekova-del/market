import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { theme } from '../../src/theme';
import { useMobileStore } from '../../src/store';
import { ProductCard } from '../../src/components/ProductCard';
import { Heart } from 'lucide-react-native';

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
];

export default function MobileFavoritesScreen() {
  const { favorites } = useMobileStore();

  const favProducts = MOCK_PRODUCTS.filter((p) => favorites.includes(p.slug));

  if (favProducts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Heart size={56} color={theme.colors.textMuted} />
        <Text style={styles.emptyTitle}>Список избранного пуст</Text>
        <Text style={styles.emptyDesc}>
          Нажмите на сердечко на карточке любого товара, чтобы сохранить его здесь.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ padding: theme.spacing.md }}
        renderItem={({ item }) => <ProductCard product={item as any} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    marginTop: 16,
  },
  emptyDesc: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    fontSize: theme.fontSize.sm,
  },
});
