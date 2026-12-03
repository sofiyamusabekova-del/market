import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { theme } from '../../src/theme';
import { Zap } from 'lucide-react-native';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroBanner}>
        <View style={styles.badge}>
          <Zap size={14} color={theme.colors.accentCyan} />
          <Text style={styles.badgeText}>НОВАЯ КОЛЛЕКЦИЯ</Text>
        </View>
        <Text style={styles.heroTitle}>Премиальная техника будущего</Text>
        <Text style={styles.heroSubtitle}>
          Официальная гарантия, быстрая доставка и удобная оплата.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
  },
  content: {
    padding: theme.spacing.md,
  },
  heroBanner: {
    backgroundColor: theme.colors.bgSecondary,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: theme.radius.full,
    marginBottom: theme.spacing.sm,
  },
  badgeText: {
    color: theme.colors.accentCyan,
    fontSize: theme.fontSize.xs,
    fontWeight: '700',
  },
  heroTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.xxl,
    fontWeight: '800',
    marginBottom: theme.spacing.xs,
  },
  heroSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    lineHeight: 22,
  },
});
