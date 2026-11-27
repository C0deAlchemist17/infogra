import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, Share, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { fetchProduct, Product, formatPrice, whatsappLink } from '../api'
import { colors } from '../theme'
import { useI18n, CATEGORY_AR, CATEGORY_EN } from '../i18n'
import { useCart } from '../cart'

export default function ProductScreen({ route, navigation }: any) {
  const { id } = route.params
  const { t, locale } = useI18n()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    fetchProduct(id).then((r) => setProduct(r.product)).catch(console.warn).finally(() => setLoading(false))
  }, [id])

  const share = useCallback(() => {
    if (!product) return
    Share.share({ message: `${product.name}\n${formatPrice(product.price)}\n${locale === 'ar' ? 'من INFOGRA' : 'from INFOGRA'}` })
  }, [product, locale])

  if (loading) return <SafeAreaView style={styles.safe}><ActivityIndicator color={colors.primaryLight} style={{ marginTop: 60 }} /></SafeAreaView>
  if (!product) return <SafeAreaView style={styles.safe}><Text style={styles.empty}>404</Text></SafeAreaView>

  const specs = product.specifications || {}
  const specEntries = Object.entries(specs).filter(([, v]) => v !== null && v !== '' && typeof v !== 'object')
  const outOfStock = (product.stock ?? 0) <= 0
  const catLabel = locale === 'ar' ? CATEGORY_AR[product.category || ''] : CATEGORY_EN[product.category || '']

  const orderMsg = `${locale === 'ar' ? 'مرحبًا، أريد طلب:' : 'Hello, I would like to order:'}\n• ${product.name} × 1 — ${formatPrice(product.price)}\n${product.sku ? `SKU: ${product.sku}\n` : ''}— INFOGRA App`

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.imgBox}>
          {product.images?.[0] ? <Image source={{ uri: product.images[0] }} style={styles.img} resizeMode="contain" /> : <Text style={{ fontSize: 60 }}>📦</Text>}
        </View>
        <View style={styles.body}>
          <Text style={styles.cat}>{catLabel}</Text>
          <Text style={styles.name}>{product.name}</Text>
          {product.brand ? <Text style={styles.brand}>{product.brand}</Text> : null}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.originalPrice && product.originalPrice > product.price && (
              <Text style={styles.oldPrice}>{formatPrice(product.originalPrice)}</Text>
            )}
          </View>
          <View style={styles.badges}>
            <View style={[styles.badge, outOfStock ? styles.badgeRed : styles.badgeGreen]}>
              <Text style={styles.badgeText}>{outOfStock ? t('outOfStock') : `${t('inStock')} (${product.stock})`}</Text>
            </View>
            {String(product.condition || '').toLowerCase() === 'used' && (
              <View style={[styles.badge, { backgroundColor: 'rgba(251,191,36,0.15)' }]}><Text style={[styles.badgeText, { color: colors.warning }]}>{t('used')}</Text></View>
            )}
            {product.warranty ? <View style={styles.badge}><Text style={styles.badgeText}>{product.warranty}</Text></View> : null}
          </View>

          {product.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('description')}</Text>
              <Text style={styles.desc}>{product.description}</Text>
            </View>
          ) : null}

          {specEntries.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('specifications')}</Text>
              {specEntries.slice(0, 20).map(([k, v]) => (
                <View key={k} style={styles.specRow}>
                  <Text style={styles.specKey}>{k}</Text>
                  <Text style={styles.specVal}>{String(v)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.iconBtn} onPress={share}><Text style={{ fontSize: 20 }}>↗</Text></TouchableOpacity>
        <TouchableOpacity
          style={[styles.addBtn, (outOfStock || added) && { opacity: 0.6 }]}
          disabled={outOfStock || added}
          onPress={() => { addItem(product); setAdded(true); setTimeout(() => setAdded(false), 1500) }}
        >
          <Text style={styles.addText}>{added ? t('addedToCart') : t('addToCart')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(whatsappLink(orderMsg))}>
          <Text style={styles.waText}>{t('checkout')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  imgBox: { height: 280, backgroundColor: '#0d1530', alignItems: 'center', justifyContent: 'center' },
  img: { width: '100%', height: '100%' },
  body: { padding: 16 },
  cat: { color: colors.primaryLight, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  name: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 6, lineHeight: 26 },
  brand: { color: colors.textDim, fontSize: 14, marginTop: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  price: { color: colors.primaryLight, fontSize: 24, fontWeight: '900' },
  oldPrice: { color: colors.textDim, fontSize: 15, textDecorationLine: 'line-through' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  badge: { backgroundColor: 'rgba(52,211,153,0.12)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeRed: { backgroundColor: 'rgba(248,113,113,0.12)' },
  badgeGreen: {},
  badgeText: { color: colors.success, fontSize: 12, fontWeight: '700' },
  section: { marginTop: 20 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 8 },
  desc: { color: colors.textDim, fontSize: 14, lineHeight: 21 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  specKey: { color: colors.textDim, fontSize: 13, flex: 1 },
  specVal: { color: colors.text, fontSize: 13, fontWeight: '600', flex: 1, textAlign: 'right' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', gap: 10, padding: 16, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
  iconBtn: { width: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  addBtn: { flex: 1, backgroundColor: colors.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingVertical: 15 },
  addText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  waBtn: { flex: 1, backgroundColor: '#25D366', borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingVertical: 15 },
  waText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  empty: { color: colors.textDim, textAlign: 'center', marginTop: 60, fontSize: 18 },
})
