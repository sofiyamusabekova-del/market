import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { theme } from '../../src/theme';
import { useMobileStore } from '../../src/store';
import { Price } from '../../src/components/Price';
import { Button } from '../../src/components/Button';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function MobileCartScreen() {
  const router = useRouter();
  const { cart, removeFromCart, updateQuantity, totalAmount, clearCart, locale, t } = useMobileStore();

  if (cart.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <ShoppingBag size={56} color={theme.colors.textMuted} />
        <Text style={styles.emptyTitle}>{t.emptyCart}</Text>
        <Text style={styles.emptyDesc}>
          {locale === 'ru'
            ? 'Перейдите в каталог, чтобы выбрать качественную технику.'
            : 'Explore our catalog to find premium tech gear.'}
        </Text>
        <Button
          title={locale === 'ru' ? 'В каталог' : 'Go to Catalog'}
          onPress={() => router.push('/(tabs)/catalog' as any)}
          style={{ marginTop: 20 }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>
          {t.cart} ({cart.reduce((c, i) => c + i.quantity, 0)})
        </Text>
        <TouchableOpacity onPress={clearCart}>
          <Text style={styles.clearText}>
            {locale === 'ru' ? 'Очистить' : 'Clear'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cart}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.cartCard}>
            <Image
              source={{ uri: item.product.images[0] }}
              style={styles.cartImg}
            />
            <View style={styles.cartInfo}>
              <Text style={styles.cartItemTitle} numberOfLines={2}>
                {item.product.title[locale] || item.product.title.ru}
              </Text>
              <Price amount={item.product.price} size="sm" />

              <View style={styles.counterRow}>
                <View style={styles.counter}>
                  <TouchableOpacity
                    style={styles.counterBtn}
                    onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                  >
                    <Minus size={14} color={theme.colors.textPrimary} />
                  </TouchableOpacity>
                  <Text style={styles.counterVal}>{item.quantity}</Text>
                  <TouchableOpacity
                    style={styles.counterBtn}
                    onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                  >
                    <Plus size={14} color={theme.colors.textPrimary} />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => removeFromCart(item.product.id)}
                >
                  <Trash2 size={16} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      <View style={styles.checkoutBar}>
        <View style={styles.checkoutRow}>
          <Text style={styles.checkoutLabel}>{t.total}</Text>
          <Price amount={totalAmount} size="lg" />
        </View>
        <Button
          title={t.checkout}
          variant="primary"
          onPress={() => router.push('/checkout')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  headerTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
  },
  clearText: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.sm,
  },
  list: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: 100,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    gap: 12,
  },
  cartImg: {
    width: 80,
    height: 80,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.bgSecondary,
  },
  cartInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cartItemTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.bgSecondary,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  counterBtn: {
    padding: 6,
  },
  counterVal: {
    color: theme.colors.textPrimary,
    fontWeight: '700',
    paddingHorizontal: 8,
  },
  deleteBtn: {
    padding: 6,
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
    padding: theme.spacing.md,
    gap: 10,
  },
  checkoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  checkoutLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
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
    fontSize: theme.fontSize.xl,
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
