import React from 'react'
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { Product, formatPrice } from '../api'
import { colors, radius, spacing } from '../theme'
import { useI18n } from '../i18n'

export default function ProductCard({ product, onPress, compact }: { product: Product; onPress: () => void; compact?: boolean }) {
  const { locale, t } = useI18n()
  const image = product.images?.[0]
  const used = String(product.condition || '').toLowerCase() === 'used'
  const inStock = (product.stock ?? 0) > 0

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.compactCard]}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
    >
      <View style={[styles.imageWrap, compact && styles.compactImage]}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} resizeMode="contain" />
        ) : (
          <Feather name="cpu" size={34} color={colors.textMuted} />
        )}
        <View style={styles.statusBadge}>
          <View style={[styles.statusDot, { backgroundColor: inStock ? colors.success : colors.danger }]} />
          <Text style={[styles.statusText, { color: inStock ? colors.success : colors.danger }]}>
            {inStock ? t('inStock') : t('outOfStock')}
          </Text>
        </View>
        {used ? (
          <View style={styles.usedBadge}>
            <Text style={styles.usedText}>{locale === 'ar' ? 'مستعمل' : 'Used'}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.details}>
        <Text style={styles.brand} numberOfLines={1}>{product.brand || product.category || 'INFOGRA'}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Feather name="arrow-up-right" size={14} color={colors.primaryLight} />
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 9,
    marginHorizontal: 6,
    marginBottom: 12,
    flex: 1,
    maxWidth: '48%',
    overflow: 'hidden',
  },
  compactCard: { maxWidth: 176, width: 176, flex: 0, marginStart: 0, marginEnd: spacing.sm },
  imageWrap: {
    height: 136,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
    overflow: 'hidden',
  },
  compactImage: { height: 112 },
  image: { width: '100%', height: '100%' },
  statusBadge: {
    position: 'absolute',
    top: 8,
    start: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(7, 17, 31, 0.9)',
  },
  statusDot: { width: 5, height: 5, borderRadius: radius.pill },
  statusText: { fontSize: 9, fontWeight: '800' },
  usedBadge: {
    position: 'absolute',
    bottom: 8,
    start: 8,
    backgroundColor: 'rgba(244,188,98,0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  usedText: { color: colors.warning, fontSize: 9, fontWeight: '800' },
  details: { paddingHorizontal: 3, paddingBottom: 3 },
  name: { color: colors.text, fontSize: 12, fontWeight: '700', minHeight: 34, lineHeight: 17, marginTop: 4, textAlign: 'left' },
  brand: { color: colors.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  price: { color: colors.text, fontSize: 13, fontWeight: '900' },
})
