import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { fetchProducts, Product, ProductListResponse } from '../api'
import { colors, radius, spacing } from '../theme'
import { useI18n, CATEGORY_AR, CATEGORY_EN } from '../i18n'
import { useCart } from '../cart'
import ProductCard from '../components/ProductCard'
import { Eyebrow, SectionHeading } from '../components/Primitives'

const QUICK_CATS = [
  { key: 'laptops', icon: 'cpu' },
  { key: 'phones', icon: 'smartphone' },
  { key: 'security-systems', icon: 'camera' },
  { key: 'graphics-cards', icon: 'cpu' },
  { key: 'monitors', icon: 'monitor' },
  { key: 'speakers', icon: 'speaker' },
  { key: 'desktops', icon: 'monitor' },
  { key: 'accessories', icon: 'package' },
] as const

export default function HomeScreen({ navigation }: any) {
  const { t, locale } = useI18n()
  const { count } = useCart()
  const [data, setData] = useState<ProductListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [query, setQuery] = useState('')
  const [loadError, setLoadError] = useState(false)
  const ar = locale === 'ar'

  const load = useCallback(async () => {
    setLoadError(false)
    try {
      const response = await fetchProducts({ limit: 12, sort: 'newest' })
      setData(response)
    } catch (error) {
      console.error('Unable to load home products.', error)
      setLoadError(true)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const goStore = (category?: string, search?: string) => {
    navigation.navigate('StoreTab', { category, search })
  }

  const header = useMemo(() => (
    <View style={styles.content}>
      <View style={[styles.topBar, ar && styles.rtl]}>
        <View style={[styles.brandBlock, ar && styles.rtl]}>
          <View style={styles.brandMark}><Feather name="hexagon" size={19} color={colors.white} /></View>
          <View>
            <Text style={styles.logo}>INFOGRA</Text>
            <Text style={styles.tagline}>{t('tagline')}</Text>
          </View>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${t('cart')} ${count}`}
          onPress={() => navigation.navigate('Cart')}
          style={styles.cartButton}
        >
          <Feather name="shopping-bag" size={19} color={colors.text} />
          {count > 0 ? <View style={styles.cartCount}><Text style={styles.cartCountText}>{count > 9 ? '9+' : count}</Text></View> : null}
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <View style={[styles.heroOrb, ar ? styles.heroOrbRtl : null]} />
        <View style={[styles.heroArt, styles.pointerEventsNone]}>
          <Feather name="cpu" size={82} color="rgba(151, 185, 255, 0.18)" />
          <View style={styles.heroArtLine} />
        </View>
        <Eyebrow>{t('homeEyebrow')}</Eyebrow>
        <Text style={[styles.heroTitle, ar && styles.textRight]}>{t('homeHeadline')}</Text>
        <Text style={[styles.heroDescription, ar && styles.textRight]}>{t('homeSubhead')}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => goStore()}
          style={[styles.heroButton, ar && styles.rtl]}
          activeOpacity={0.85}
        >
          <Text style={styles.heroButtonText}>{t('browseStore')}</Text>
          <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={16} color={colors.white} />
        </TouchableOpacity>
        <View style={[styles.heroFooter, ar && styles.rtl]}>
          <View style={styles.heroFooterIcon}><Feather name="shield" size={13} color={colors.success} /></View>
          <Text style={styles.heroFooterText}>{ar ? 'منتجات مختارة ودعم موثوق' : 'Curated products. Reliable support.'}</Text>
        </View>
      </View>

      <View style={[styles.searchBar, ar && styles.rtl]}>
        <Feather name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, ar && styles.textRight]}
          placeholder={t('searchHint')}
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => goStore(undefined, query)}
          returnKeyType="search"
          accessibilityLabel={t('searchHint')}
        />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('search')}
          onPress={() => goStore(undefined, query)}
          style={styles.searchAction}
        >
          <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={16} color={colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <SectionHeading title={t('categories')} rtl={ar} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
          {QUICK_CATS.map(({ key, icon }) => (
            <TouchableOpacity key={key} style={styles.categoryChip} onPress={() => goStore(key)} activeOpacity={0.82}>
              <Feather name={icon} size={15} color={colors.primaryLight} />
              <Text style={styles.categoryText} numberOfLines={1}>
                {(ar ? CATEGORY_AR : CATEGORY_EN)[key] || key}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.88}
        onPress={() => navigation.navigate('Maintenance')}
        style={[styles.maintenanceCard, ar && styles.rtl]}
      >
        <View style={styles.maintenanceIcon}><Feather name="tool" size={20} color={colors.primaryLight} /></View>
        <View style={styles.maintenanceCopy}>
          <Text style={[styles.maintenanceEyebrow, ar && styles.textRight]}>{t('supportEyebrow')}</Text>
          <Text style={[styles.maintenanceTitle, ar && styles.textRight]}>{t('supportTitle')}</Text>
          <Text style={[styles.maintenanceDescription, ar && styles.textRight]} numberOfLines={2}>{t('supportDescription')}</Text>
        </View>
        <Feather name={ar ? 'chevron-left' : 'chevron-right'} size={19} color={colors.textDim} />
      </TouchableOpacity>

      <View style={[styles.productsHeading, ar && styles.rtl]}>
        <View>
          <Eyebrow>{ar ? 'جديد في المتجر' : 'JUST ARRIVED'}</Eyebrow>
          <Text style={[styles.productsTitle, ar && styles.textRight]}>{t('newArrivals')}</Text>
        </View>
        <TouchableOpacity onPress={() => goStore()} accessibilityRole="button" style={[styles.viewAllButton, ar && styles.rtl]}>
          <Text style={styles.viewAllText}>{t('viewAll')}</Text>
          <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={14} color={colors.primaryLight} />
        </TouchableOpacity>
      </View>
    </View>
  ), [ar, count, goStore, navigation, query, t])

  const products = data?.products || []
  const emptyState = loadError ? (
    <View style={styles.emptyState}>
      <Feather name="wifi-off" size={22} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>{t('loadError')}</Text>
      <TouchableOpacity onPress={() => { setLoading(true); void load() }} style={styles.retryButton}>
        <Text style={styles.retryText}>{t('tryAgain')}</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <View style={styles.emptyState}>
      <Feather name="search" size={22} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>{t('noProducts')}</Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList<Product>
        data={loading ? [] : products}
        keyExtractor={(product) => product.id}
        numColumns={2}
        columnWrapperStyle={!loading && products.length ? styles.productRow : undefined}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => navigation.navigate('Product', { id: item.id })} />
        )}
        ListEmptyComponent={loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color={colors.primaryLight} />
            <Text style={styles.loadingText}>{t('loadingProducts')}</Text>
          </View>
        ) : emptyState}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load() }} tintColor={colors.primaryLight} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  topBar: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  brandBlock: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  logo: { color: colors.text, fontSize: 16, fontWeight: '900', letterSpacing: 1.3 },
  tagline: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  cartButton: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  cartCount: { position: 'absolute', top: -4, end: -4, minWidth: 17, height: 17, paddingHorizontal: 4, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  cartCountText: { color: colors.white, fontSize: 9, fontWeight: '900' },
  hero: { position: 'relative', overflow: 'hidden', borderRadius: radius.xl, minHeight: 282, padding: 22, backgroundColor: '#112744', borderWidth: 1, borderColor: 'rgba(118,168,255,0.2)', marginBottom: spacing.lg },
  heroOrb: { position: 'absolute', width: 210, height: 210, borderRadius: 110, backgroundColor: 'rgba(52,120,246,0.14)', top: -86, end: -82 },
  heroOrbRtl: { end: undefined, start: -82 },
  heroArt: { position: 'absolute', top: 26, end: 15, width: 100, height: 100, alignItems: 'center', justifyContent: 'center' },
  pointerEventsNone: { pointerEvents: 'none' },
  heroArtLine: { position: 'absolute', width: 74, height: 74, borderRadius: 38, borderWidth: 1, borderColor: 'rgba(151,185,255,0.22)' },
  heroTitle: { maxWidth: '88%', color: colors.text, fontSize: 29, lineHeight: 36, fontWeight: '900', letterSpacing: -0.8, marginTop: 2 },
  heroDescription: { maxWidth: '94%', color: '#B9C9DE', fontSize: 13, lineHeight: 20, marginTop: 9 },
  heroButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 15, paddingVertical: 11, marginTop: 17 },
  heroButtonText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  heroFooter: { position: 'absolute', bottom: 17, start: 22, flexDirection: 'row', alignItems: 'center', gap: 7 },
  heroFooterIcon: { width: 21, height: 21, borderRadius: radius.pill, backgroundColor: 'rgba(54,201,148,0.12)', alignItems: 'center', justifyContent: 'center' },
  heroFooterText: { color: '#AABAD0', fontSize: 10, fontWeight: '600' },
  searchBar: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 12, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.xl },
  searchInput: { flex: 1, minWidth: 0, color: colors.text, fontSize: 13, paddingVertical: 12 },
  searchAction: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  section: { marginBottom: spacing.xl },
  categoryList: { gap: 8, paddingRight: 4 },
  categoryChip: { height: 39, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12 },
  categoryText: { maxWidth: 100, color: colors.textDim, fontSize: 11, fontWeight: '700' },
  maintenanceCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(118,168,255,0.22)', padding: 14, marginBottom: 28 },
  maintenanceIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.14)' },
  maintenanceCopy: { flex: 1 },
  maintenanceEyebrow: { color: colors.primaryLight, fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  maintenanceTitle: { color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 4 },
  maintenanceDescription: { color: colors.textMuted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  productsHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: spacing.md },
  productsTitle: { color: colors.text, fontSize: 21, fontWeight: '900', letterSpacing: -0.4, marginTop: -7 },
  viewAllButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingBottom: 3 },
  viewAllText: { color: colors.primaryLight, fontSize: 11, fontWeight: '800' },
  listContent: { paddingBottom: 28 },
  productRow: { paddingHorizontal: 10, justifyContent: 'flex-start' },
  loadingState: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: colors.textMuted, fontSize: 12 },
  emptyState: { minHeight: 125, marginHorizontal: 16, marginTop: 4, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  emptyTitle: { color: colors.textDim, fontSize: 12, textAlign: 'center', paddingHorizontal: 20 },
  retryButton: { borderRadius: radius.pill, backgroundColor: colors.surfaceRaised, paddingHorizontal: 14, paddingVertical: 8 },
  retryText: { color: colors.primaryLight, fontSize: 11, fontWeight: '800' },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
