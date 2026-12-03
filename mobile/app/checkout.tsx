import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { theme } from '../src/theme';
import { useMobileStore } from '../src/store';
import { Price } from '../src/components/Price';
import { Button } from '../src/components/Button';
import { CheckCircle2, Lock, Truck, CreditCard } from 'lucide-react-native';

export default function MobileCheckoutScreen() {
  const router = useRouter();
  const { cart, totalAmount, createOrder, locale, user } = useMobileStore();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '+998 90 ');
  const [address, setAddress] = useState('г. Ташкент, Юнусабад');
  const [paymentMethod, setPaymentMethod] = useState<'test_card' | 'cash'>('test_card');
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const deliveryFee = 25000;
  const finalTotal = totalAmount + deliveryFee;

  const handleSubmit = async () => {
    if (!fullName || !phone || !address) {
      Alert.alert(
        locale === 'ru' ? 'Ошибка' : 'Error',
        locale === 'ru' ? 'Пожалуйста, заполните все обязательные поля' : 'Please fill all required fields'
      );
      return;
    }

    const order = await createOrder({
      fullName,
      phone,
      city: 'Ташкент',
      address,
      deliveryMethod: 'courier',
      paymentMethod,
    });

    if (order) {
      setOrderNumber(order.orderNumber);
      setIsSuccess(true);
    }
  };

  if (isSuccess) {
    return (
      <View style={styles.successContainer}>
        <CheckCircle2 size={64} color={theme.colors.success} />
        <Text style={styles.successTitle}>
          {locale === 'ru' ? 'Заказ оформлен!' : 'Order Placed!'}
        </Text>
        <Text style={styles.orderNumBadge}>#{orderNumber}</Text>
        <Text style={styles.successDesc}>
          {locale === 'ru'
            ? 'Спасибо за покупку! Мы уже готовим ваш заказ к отправке курьером.'
            : 'Thank you for your purchase! We are preparing your order for courier delivery.'}
        </Text>
        <Button
          title={locale === 'ru' ? 'В каталог' : 'Back to Catalog'}
          onPress={() => router.replace('/(tabs)/catalog' as any)}
          style={{ marginTop: 24, minWidth: 200 }}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <Text style={styles.sectionTitle}>
        {locale === 'ru' ? '1. Данные получателя' : '1. Recipient Details'}
      </Text>
      <View style={styles.card}>
        <Text style={styles.label}>{locale === 'ru' ? 'ФИО:' : 'Full Name:'}</Text>
        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Иван Иванов"
          placeholderTextColor={theme.colors.textMuted}
        />

        <Text style={styles.label}>{locale === 'ru' ? 'Телефон:' : 'Phone:'}</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholderTextColor={theme.colors.textMuted}
        />

        <Text style={styles.label}>{locale === 'ru' ? 'Адрес доставки:' : 'Delivery Address:'}</Text>
        <TextInput
          style={[styles.input, { minHeight: 60 }]}
          value={address}
          onChangeText={setAddress}
          multiline
          placeholderTextColor={theme.colors.textMuted}
        />
      </View>

      <Text style={styles.sectionTitle}>
        {locale === 'ru' ? '2. Способ оплаты' : '2. Payment Method'}
      </Text>
      <View style={styles.card}>
        <TouchableOpacity
          style={[styles.payOption, paymentMethod === 'test_card' && styles.payOptionActive]}
          onPress={() => setPaymentMethod('test_card')}
        >
          <CreditCard size={20} color={theme.colors.accentCyan} />
          <View style={{ flex: 1 }}>
            <Text style={styles.payTitle}>Банковская карта (Тест ✓)</Text>
            <Text style={styles.paySub}>Uzcard / Humo / Visa / Mastercard</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.payOption, paymentMethod === 'cash' && styles.payOptionActive]}
          onPress={() => setPaymentMethod('cash')}
        >
          <Truck size={20} color={theme.colors.textSecondary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.payTitle}>Оплата при получении</Text>
            <Text style={styles.paySub}>Наличными курьеру или терминал</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Товары ({cart.reduce((c, i) => c + i.quantity, 0)}):</Text>
          <Price amount={totalAmount} size="sm" />
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Доставка по городу:</Text>
          <Price amount={deliveryFee} size="sm" />
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>К оплате:</Text>
          <Price amount={finalTotal} size="lg" />
        </View>

        <Button
          title={locale === 'ru' ? 'Подтвердить заказ' : 'Confirm Order'}
          onPress={handleSubmit}
          icon={<Lock size={18} color="#ffffff" />}
          style={{ marginTop: 16 }}
        />
      </View>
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
    paddingBottom: 40,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  card: {
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    gap: 8,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: 4,
  },
  input: {
    backgroundColor: theme.colors.bgInput,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    borderRadius: theme.radius.sm,
    padding: 10,
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.md,
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    marginTop: 6,
  },
  payOptionActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
  },
  payTitle: {
    color: theme.colors.textPrimary,
    fontWeight: '600',
  },
  paySub: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.xs,
  },
  summaryCard: {
    backgroundColor: theme.colors.bgSecondary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  summaryLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  totalLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderSubtle,
    marginVertical: 8,
  },
  successContainer: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  successTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.xl,
    fontWeight: '800',
    marginTop: 16,
  },
  orderNumBadge: {
    color: theme.colors.accentCyan,
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    marginTop: 8,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  successDesc: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
});
