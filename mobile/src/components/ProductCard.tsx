import React from 'react'
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native'
import { Product, formatPrice } from '../api'
import { colors } from '../theme'
import { useI18n } from '../i18n'

export default function ProductCard({ product, onPress, compact }: { product: Product; onPress: () => void; compact?: boolean }) {
  const { locale } = useI18n()
  const img = product.images?.[0]
  const used = String(product.condition || '').toLowerCase() === 'used'
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.imgWrap}>
        {img ? <Image source={{ uri: img }} style={styles.img} resizeMode="contain" /> : <Text style={styles.imgFallback}>📦</Text>}
        {used && <View style={styles.usedBadge}><Text style={styles.usedText}>{locale === 'ar' ? 'مستعمل' : 'Used'}</Text></View>}
      </View>
      <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
      <Text style={styles.brand} numberOfLines={1}>{product.brand || '—'}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        {(product.stock ?? 0) <= 0 && <Text style={styles.oos}>•</Text>}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 10, margin: 6, flex: 1, maxWidth: '48%' },
  imgWrap: { height: 110, borderRadius: 10, backgroundColor: '#0d1530', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  img: { width: '100%', height: '100%', borderRadius: 10 },
  imgFallback: { fontSize: 34 },
  usedBadge: { position: 'absolute', top: 6, start: 6, backgroundColor: 'rgba(251,191,36,0.2)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  usedText: { color: colors.warning, fontSize: 10, fontWeight: '700' },
  name: { color: colors.text, fontSize: 12, fontWeight: '600', minHeight: 30 },
  brand: { color: colors.textDim, fontSize: 11, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  price: { color: colors.primaryLight, fontSize: 14, fontWeight: '800' },
  oos: { color: colors.danger, marginStart: 6 },
})
