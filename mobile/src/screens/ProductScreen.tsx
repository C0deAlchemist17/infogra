import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { fetchProduct, Product, formatPrice, whatsappLink } from '../api'
import { colors, radius, spacing } from '../theme'
import { useI18n, CATEGORY_AR, CATEGORY_EN } from '../i18n'
import { useCart } from '../cart'
import { AppButton, Eyebrow } from '../components/Primitives'

export default function ProductScreen({ route, navigation }: any) {
  const { id } = route.params
  const { t, locale } = useI18n()
  const { addItem } = useCart()
  const ar = locale === 'ar'
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [added, setAdded] = useState(false)

  const loadProduct = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    try {
      const response = await fetchProduct(id)
      setProduct(response.product)
    } catch (error) {
      console.error('Unable to load product details.', error)
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { void loadProduct() }, [loadProduct])

  const shareProduct = async () => {
    if (!product) return
    try {
      await Share.share({ message: `${product.name}\n${formatPrice(product.price)}\n${ar ? 'من INFOGRA' : 'from INFOGRA'}` })
    } catch (error) {
      console.error('Unable to share product details.', error)
    }
  }

  const repairDevice = useMemo(() => {
    const category = String(product?.category || '').toLowerCase()
    if (category.includes('laptop')) return 'laptop'
    if (category.includes('phone') || category.includes('mobile')) return 'mobile'
    return 'pc'
  }, [product?.category])

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.state}>
          <ActivityIndicator color={colors.primaryLight} />
          <Text style={styles.stateText}>{t('loading')}</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.state}>
          <Feather name={loadError ? 'wifi-off' : 'package'} size={28} color={colors.textMuted} />
          <Text style={styles.stateText}>{loadError ? t('loadError') : t('noProducts')}</Text>
          {loadError ? <AppButton title={t('tryAgain')} onPress={() => void loadProduct()} icon="refresh-cw" /> : null}
          <AppButton title={t('back')} onPress={() => navigation.goBack()} variant="quiet" />
        </View>
      </SafeAreaView>
    )
  }

  const specifications = Object.entries(product.specifications || {})
    .filter(([, value]) => value !== null && value !== '' && typeof value !== 'object')
  const inStock = (product.stock ?? 0) > 0
  const categoryLabel = (ar ? CATEGORY_AR : CATEGORY_EN)[product.category || ''] || product.category
  const orderMessage = `${ar ? 'مرحبًا، أريد طلب:' : 'Hello, I would like to order:'}\n• ${product.name} × 1 — ${formatPrice(product.price)}\n${product.sku ? `SKU: ${product.sku}\n` : ''}— INFOGRA App`

  const orderOnWhatsApp = async () => {
    try {
      await Linking.openURL(whatsappLink(orderMessage))
    } catch (error) {
      console.error('Unable to open WhatsApp for the product order.', error)
      Alert.alert(
        ar ? 'تعذر فتح واتساب' : 'Could not open WhatsApp',
        ar ? 'حاول مرة أخرى أو أعد المحاولة لاحقًا.' : 'Please try again or retry later.',
      )
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.imageStage}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.topButton, styles.backButton]} accessibilityRole="button" accessibilityLabel={t('back')}>
            <Feather name={ar ? 'arrow-right' : 'arrow-left'} size={18} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => void shareProduct()} style={[styles.topButton, styles.shareButton]} accessibilityRole="button" accessibilityLabel={t('share')}>
            <Feather name="share-2" size={17} color={colors.text} />
          </TouchableOpacity>
          {product.images?.[0] ? (
            <Image source={{ uri: product.images[0] }} style={styles.productImage} resizeMode="contain" />
          ) : (
            <Feather name="cpu" size={58} color={colors.textMuted} />
          )}
          <View style={[styles.stockPill, !inStock && styles.outOfStockPill]}>
            <View style={[styles.stockDot, { backgroundColor: inStock ? colors.success : colors.danger }]} />
            <Text style={[styles.stockText, { color: inStock ? colors.success : colors.danger }]}>{inStock ? t('inStock') : t('outOfStock')}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Eyebrow>{categoryLabel || t('store')}</Eyebrow>
          <Text style={[styles.name, ar && styles.textRight]}>{product.name}</Text>
          {product.brand ? <Text style={[styles.brand, ar && styles.textRight]}>{product.brand}</Text> : null}

          <View style={[styles.pricePanel, ar && styles.rtl]}>
            <View>
              <Text style={[styles.priceLabel, ar && styles.textRight]}>{ar ? 'السعر الحالي' : 'CURRENT PRICE'}</Text>
              <Text style={styles.price}>{formatPrice(product.price)}</Text>
            </View>
            {product.originalPrice && product.originalPrice > product.price ? (
              <Text style={styles.oldPrice}>{formatPrice(product.originalPrice)}</Text>
            ) : null}
          </View>

          <TouchableOpacity
            activeOpacity={0.86}
            style={[styles.repairCard, ar && styles.rtl]}
            onPress={() => navigation.navigate('Main', {
              screen: 'Maintenance',
              params: { deviceType: repairDevice, deviceModel: product.name },
            })}
            accessibilityRole="button"
          >
            <View style={styles.repairIcon}><Feather name="tool" size={18} color={colors.primaryLight} /></View>
            <View style={styles.repairCopy}>
              <Text style={[styles.repairTitle, ar && styles.textRight]}>{t('requestService')}</Text>
              <Text style={[styles.repairSub, ar && styles.textRight]}>{t('warrantyHelp')}</Text>
            </View>
            <Feather name={ar ? 'chevron-left' : 'chevron-right'} size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {product.warranty ? (
            <View style={[styles.warrantyPill, ar && styles.rtl]}>
              <Feather name="shield" size={14} color={colors.success} />
              <Text style={styles.warrantyText}>{product.warranty}</Text>
            </View>
          ) : null}

          {product.description ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, ar && styles.textRight]}>{t('description')}</Text>
              <Text style={[styles.description, ar && styles.textRight]}>{product.description}</Text>
            </View>
          ) : null}

          {specifications.length > 0 ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, ar && styles.textRight]}>{t('specifications')}</Text>
              <View style={styles.specsCard}>
                {specifications.slice(0, 20).map(([key, value]) => (
                  <View key={key} style={[styles.specRow, ar && styles.rtl]}>
                    <Text style={[styles.specKey, ar && styles.textRight]}>{key}</Text>
                    <Text style={[styles.specValue, ar && styles.textRight]}>{String(value)}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, ar && styles.rtl]}>
        <AppButton
          title={added ? t('addedToCart') : t('addToCart')}
          onPress={() => {
            addItem(product)
            setAdded(true)
            setTimeout(() => setAdded(false), 1400)
          }}
          icon={added ? 'check' : 'shopping-bag'}
          disabled={!inStock}
          style={styles.cartButton}
        />
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => void orderOnWhatsApp()}
          style={styles.whatsappButton}
        >
          <Feather name="message-circle" size={17} color={colors.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: 106 },
  imageStage: { height: 300, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  productImage: { width: '88%', height: '82%' },
  topButton: { position: 'absolute', top: 14, zIndex: 2, width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(7,17,31,0.82)', borderWidth: 1, borderColor: colors.border },
  backButton: { start: 16 },
  shareButton: { end: 16 },
  stockPill: { position: 'absolute', bottom: 14, start: 16, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
  outOfStockPill: { backgroundColor: colors.bg },
  stockDot: { width: 6, height: 6, borderRadius: radius.pill },
  stockText: { fontSize: 10, fontWeight: '800' },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  name: { color: colors.text, fontSize: 22, lineHeight: 30, fontWeight: '900', letterSpacing: -0.5, marginTop: 1 },
  brand: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginTop: 7 },
  pricePanel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, marginTop: 17, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  priceLabel: { color: colors.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  price: { color: colors.primaryLight, fontSize: 21, fontWeight: '900', marginTop: 4 },
  oldPrice: { color: colors.textMuted, fontSize: 12, textDecorationLine: 'line-through' },
  repairCard: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, marginTop: 12, borderRadius: radius.md, backgroundColor: 'rgba(52,120,246,0.09)', borderWidth: 1, borderColor: 'rgba(118,168,255,0.23)' },
  repairIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.15)' },
  repairCopy: { flex: 1 },
  repairTitle: { color: colors.text, fontSize: 12, fontWeight: '800' },
  repairSub: { color: colors.textMuted, fontSize: 10, marginTop: 3 },
  warrantyPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: 'rgba(54,201,148,0.1)' },
  warrantyText: { color: colors.success, fontSize: 10, fontWeight: '700' },
  section: { marginTop: 24 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '900', marginBottom: 10 },
  description: { color: colors.textDim, fontSize: 13, lineHeight: 21 },
  specsCard: { paddingHorizontal: 13, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border },
  specKey: { color: colors.textMuted, fontSize: 11, flex: 1 },
  specValue: { color: colors.text, fontSize: 11, fontWeight: '700', flex: 1, textAlign: 'right' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', gap: 10, alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
  cartButton: { flex: 1 },
  whatsappButton: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: '#168A69' },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  stateText: { color: colors.textDim, fontSize: 13, textAlign: 'center' },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
