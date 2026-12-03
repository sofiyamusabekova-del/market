import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { theme } from '../../src/theme';
import { useMobileStore } from '../../src/store';
import { Price } from '../../src/components/Price';
import { Button } from '../../src/components/Button';
import { Heart, Star, ShieldCheck, Truck, ArrowLeft } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { locale, isFavorite, toggleFavorite, addToCart } = useMobileStore();

  const fav = isFavorite(slug || '');
  const [activeImage, setActiveImage] = useState(0);

  // Fallback demo product data if offline
  const product = {
    id: 'prod_1',
    slug: slug || 'iphone-16-pro',
    title: { ru: 'Apple iPhone 16 Pro 256GB Titanium', en: 'Apple iPhone 16 Pro 256GB Titanium' },
    price: 15400000,
    oldPrice: 16900000,
    rating: 4.9,
    reviewCount: 48,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&q=80',
    ],
    description: {
      ru: 'Новейший флагман с процессором A18 Pro, титановым корпусом и продвинутой камерой 48 Мп.',
      en: 'The latest flagship with A18 Pro chip, titanium design, and 48MP camera.',
    },
    attributes: [
      { name: { ru: 'Процессор', en: 'Processor' }, value: { ru: 'Apple A18 Pro', en: 'Apple A18 Pro' } },
      { name: { ru: 'Память', en: 'Storage' }, value: { ru: '256 ГБ', en: '256 GB' } },
      { name: { ru: 'Дисплей', en: 'Display' }, value: { ru: '6.3" Super Retina XDR OLED 120Hz', en: '6.3" Super Retina XDR OLED 120Hz' } },
    ],
  };

  const title = product.title[locale] || product.title.ru;
  const desc = product.description[locale] || product.description.ru;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Image Gallery */}
        <View style={styles.gallery}>
          <Image
            source={{ uri: product.images[activeImage] || product.images[0] }}
            style={styles.mainImage}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={styles.floatingFav}
            onPress={() => toggleFavorite(product.slug)}
          >
            <Heart size={22} color={fav ? '#ef4444' : '#ffffff'} fill={fav ? '#ef4444' : 'none'} />
          </TouchableOpacity>
        </View>

        {/* Thumbnail selector */}
        <View style={styles.thumbRow}>
          {product.images.map((img, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setActiveImage(idx)}
              style={[styles.thumb, activeImage === idx && styles.activeThumb]}
            >
              <Image source={{ uri: img }} style={styles.thumbImg} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <View style={styles.body}>
          <View style={styles.ratingRow}>
            <Star size={16} color="#eab308" fill="#eab308" />
            <Text style={styles.ratingText}>{product.rating} ({product.reviewCount} отзывов)</Text>
          </View>

          <Text style={styles.title}>{title}</Text>

          <View style={styles.priceRow}>
            <Price amount={product.price} size="lg" />
            {product.oldPrice && (
              <Text style={styles.oldPrice}>{product.oldPrice.toLocaleString('ru-RU')} UZS</Text>
            )}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionHeading}>
            {locale === 'ru' ? 'Описание' : 'Description'}
          </Text>
          <Text style={styles.descText}>{desc}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionHeading}>
            {locale === 'ru' ? 'Характеристики' : 'Specifications'}
          </Text>
          {product.attributes.map((attr, idx) => (
            <View key={idx} style={styles.attrRow}>
              <Text style={styles.attrName}>{attr.name[locale] || attr.name.ru}</Text>
              <Text style={styles.attrVal}>{attr.value[locale] || attr.value.ru}</Text>
            </View>
          ))}

          <View style={styles.benefitBox}>
            <ShieldCheck size={20} color={theme.colors.accentCyan} />
            <Text style={styles.benefitText}>
              {locale === 'ru' ? 'Официальная гарантия 12 месяцев' : '12 months official warranty'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.bottomBar}>
        <Button
          title={locale === 'ru' ? 'В корзину' : 'Add to Cart'}
          variant="outline"
          style={{ flex: 1 }}
          onPress={() => addToCart(product as any)}
        />
        <Button
          title={locale === 'ru' ? 'Купить сразу' : 'Buy Now'}
          variant="primary"
          style={{ flex: 1 }}
          onPress={() => {
            addToCart(product as any);
            router.push('/checkout');
          }}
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
  scroll: {
    paddingBottom: 100,
  },
  gallery: {
    width: '100%',
    height: 320,
    backgroundColor: theme.colors.bgSecondary,
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  floatingFav: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(11, 13, 19, 0.7)',
    borderRadius: theme.radius.full,
    padding: 10,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: 8,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.bgSecondary,
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  activeThumb: {
    borderColor: theme.colors.accentCyan,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  body: {
    padding: theme.spacing.md,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  ratingText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.xl,
    fontWeight: '800',
    marginBottom: theme.spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  oldPrice: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.md,
    textDecorationLine: 'line-through',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderSubtle,
    marginVertical: theme.spacing.md,
  },
  sectionHeading: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  descText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    lineHeight: 22,
  },
  attrRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubtle,
  },
  attrName: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  attrVal: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
  },
  benefitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.colors.bgCard,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.md,
  },
  benefitText: {
    color: theme.colors.textPrimary,
    fontSize: theme.fontSize.sm,
    fontWeight: '500',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
    padding: theme.spacing.md,
    flexDirection: 'row',
    gap: 10,
  },
});
