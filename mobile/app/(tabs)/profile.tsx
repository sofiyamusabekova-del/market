import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { theme } from '../../src/theme';
import { useMobileStore } from '../../src/store';
import { User, Package, Globe, Shield, LogOut, ChevronRight } from 'lucide-react-native';
import { Price } from '../../src/components/Price';

export default function MobileProfileScreen() {
  const { user, orders, locale, setLocale, t, logout } = useMobileStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* User Header */}
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <User size={32} color={theme.colors.accentCyan} />
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user?.fullName || 'Гость'}</Text>
          <Text style={styles.userPhone}>{user?.phone || 'Не авторизован'}</Text>
        </View>
      </View>

      {/* Language Toggle */}
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Globe size={20} color={theme.colors.accentCyan} />
            <Text style={styles.rowLabel}>{t.language}</Text>
          </View>
          <View style={styles.langSwitch}>
            <TouchableOpacity
              style={[styles.langBtn, locale === 'ru' && styles.langBtnActive]}
              onPress={() => setLocale('ru')}
            >
              <Text style={[styles.langText, locale === 'ru' && styles.langTextActive]}>RU</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langBtn, locale === 'en' && styles.langBtnActive]}
              onPress={() => setLocale('en')}
            >
              <Text style={[styles.langText, locale === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Orders History */}
      <Text style={styles.sectionTitle}>{t.myOrders} ({orders.length})</Text>
      {orders.length === 0 ? (
        <View style={styles.emptyOrders}>
          <Package size={36} color={theme.colors.textMuted} />
          <Text style={styles.emptyOrdersText}>У вас пока нет активных заказов</Text>
        </View>
      ) : (
        orders.map((ord) => (
          <View key={ord.orderNumber} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderNum}>#{ord.orderNumber}</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{ord.status.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.orderItemsCount}>
              Товаров: {ord.items.length} шт. • {new Date(ord.createdAt).toLocaleDateString()}
            </Text>
            <View style={styles.orderFooter}>
              <Text style={styles.orderTotalLabel}>Итого:</Text>
              <Price amount={ord.total} size="sm" />
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
  },
  scroll: {
    padding: theme.spacing.md,
    gap: 16,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: theme.colors.bgCard,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
  },
  userPhone: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: 2,
  },
  card: {
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.md,
    fontWeight: '500',
  },
  langSwitch: {
    flexDirection: 'row',
    backgroundColor: theme.colors.bgSecondary,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
  },
  langBtnActive: {
    backgroundColor: theme.colors.accentPrimary,
  },
  langText: {
    color: theme.colors.textSecondary,
    fontWeight: '700',
    fontSize: theme.fontSize.xs,
  },
  langTextActive: {
    color: '#ffffff',
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.md,
    fontWeight: '700',
  },
  emptyOrders: {
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    gap: 8,
  },
  emptyOrdersText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  orderCard: {
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    gap: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNum: {
    color: theme.colors.accentCyan,
    fontWeight: '700',
    fontSize: theme.fontSize.sm,
  },
  statusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.radius.full,
  },
  statusText: {
    color: theme.colors.success,
    fontSize: 10,
    fontWeight: '700',
  },
  orderItemsCount: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.xs,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
    paddingTop: 8,
  },
  orderTotalLabel: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.xs,
  },
});
