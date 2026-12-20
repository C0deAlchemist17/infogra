import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { fetchProducts, ProductListResponse } from '../api'
import { colors, radius, spacing } from '../theme'
import { useI18n, CATEGORY_AR, CATEGORY_EN } from '../i18n'
import ProductCard from '../components/ProductCard'
import { Eyebrow } from '../components/Primitives'

const CONDITIONS = ['all', 'new', 'used'] as const
const SORTS = ['default', 'price-low', 'price-high', 'name-asc', 'newest'] as const
const DEPARTMENTS = [
  { id: 'all', en: 'All', ar: 'الكل' },
  { id: 'computers', en: 'Computers', ar: 'كمبيوتر' },
  { id: 'laptops', en: 'Laptops', ar: 'لابتوبات' },
  { id: 'mobile', en: 'Mobile', ar: 'موبايل' },
] as const

export default function StoreScreen({ navigation, route }: any) {
  const { t, locale } = useI18n()
  const ar = locale === 'ar'
  const [data, setData] = useState<ProductListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState(route.params?.search || '')
  const [debounced, setDebounced] = useState(search)
  const [category, setCategory] = useState(route.params?.category || 'all')
  const [department, setDepartment] = useState(route.params?.department || 'all')
  const [condition, setCondition] = useState('all')
  const [brand, setBrand] = useState('all')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('default')
  const [page, setPage] = useState(1)
  const [loadError, setLoadError] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (route.params?.search !== undefined) setSearch(route.params.search)
    if (route.params?.category) setCategory(route.params.category)
    if (route.params?.department) setDepartment(route.params.department)
  }, [route.params?.category, route.params?.department, route.params?.search])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setDebounced(search)
      setPage(1)
    }, 350)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [search])

  const load = useCallback(async (nextPage: number, append: boolean) => {
    setLoadError(false)
    try {
      const response = await fetchProducts({
        search: debounced || undefined,
        category,
        department: department === 'all' ? undefined : department,
        condition: condition === 'all' ? undefined : condition,
        brand: brand === 'all' ? undefined : brand,
        inStock: inStockOnly || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort: sort === 'default' ? undefined : sort,
        page: nextPage,
        limit: 24,
      })
      setData((current) => append && current
        ? { ...response, products: [...current.products, ...response.products] }
        : response)
    } catch (error) {
      console.error('Unable to load store products.', error)
      setLoadError(true)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [category, department, condition, debounced, brand, inStockOnly, minPrice, maxPrice, sort])

  useEffect(() => {
    setLoading(true)
    setPage(1)
    void load(1, false)
  }, [load])

  const loadNextPage = () => {
    if (!data || page >= data.pagination.totalPages || loadingMore) return
    const nextPage = page + 1
    setPage(nextPage)
    setLoadingMore(true)
    void load(nextPage, true)
  }

  const categories = data?.facets?.categories || []
  const brands = (data?.facets?.brands || []).slice(0, 15)
  const sortLabel = (value: string) => {
    if (value === 'price-low') return t('sortPriceLow')
    if (value === 'price-high') return t('sortPriceHigh')
    if (value === 'name-asc') return t('sortName')
    if (value === 'newest') return t('sortNewest')
    return t('sortDefault')
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.heading, ar && styles.rtl]}>
        <View style={styles.headingCopy}>
          <Eyebrow>{t('storeEyebrow')}</Eyebrow>
          <Text style={[styles.title, ar && styles.textRight]}>{t('store')}</Text>
          <Text style={[styles.subtitle, ar && styles.textRight]}>{t('storeSubhead')}</Text>
        </View>
        <View style={styles.resultCount}>
          <Feather name="box" size={15} color={colors.primaryLight} />
          <Text style={styles.resultCountText}>{data?.pagination.total?.toLocaleString(locale) || '—'}</Text>
        </View>
      </View>

      <View style={[styles.searchWrap, ar && styles.rtl]}>
        <Feather name="search" size={17} color={colors.textMuted} />
        <TextInput
          style={[styles.search, ar && styles.textRight]}
          placeholder={t('searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          accessibilityLabel={t('searchPlaceholder')}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')} accessibilityRole="button" accessibilityLabel={t('clear')}>
            <Feather name="x-circle" size={17} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {DEPARTMENTS.map((d) => (
            <FilterChip
              key={d.id}
              label={ar ? d.ar : d.en}
              active={department === d.id}
              onPress={() => { setDepartment(d.id); setPage(1) }}
            />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <FilterChip label={t('all')} active={category === 'all'} onPress={() => { setCategory('all'); setPage(1) }} />
          {categories.map(({ category: key }) => (
            <FilterChip
              key={key}
              label={(ar ? CATEGORY_AR : CATEGORY_EN)[key] || key}
              active={category === key}
              onPress={() => { setCategory(category === key ? 'all' : key); setPage(1) }}
            />
          ))}
        </ScrollView>

        {brands.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <FilterChip label={t('all')} active={brand === 'all'} onPress={() => { setBrand('all'); setPage(1) }} />
            {brands.map(({ brand: b }) => (
              <FilterChip key={b} label={b} active={brand === b} onPress={() => { setBrand(brand === b ? 'all' : b); setPage(1) }} />
            ))}
          </ScrollView>
        )}

        <View style={[styles.filterRow, ar && styles.rtl]}>
          <View style={styles.conditionGroup}>
            {CONDITIONS.map((value) => {
              const label = value === 'all' ? t('all') : value === 'new' ? t('filterNew') : t('filterUsed')
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => { setCondition(value); setPage(1) }}
                  style={[styles.conditionChip, condition === value && styles.conditionChipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: condition === value }}
                >
                  <Text style={[styles.conditionText, condition === value && styles.conditionTextActive]}>{label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
          <TouchableOpacity
            onPress={() => { setInStockOnly((v) => !v); setPage(1) }}
            style={[styles.conditionChip, inStockOnly && styles.conditionChipActive]}
            accessibilityRole="button"
          >
            <Text style={[styles.conditionText, inStockOnly && styles.conditionTextActive]}>{ar ? 'المتوفر' : 'In stock'}</Text>
          </TouchableOpacity>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortOptions}>
            {SORTS.map((value) => (
              <TouchableOpacity
                key={value}
                onPress={() => { setSort(value); setPage(1) }}
                style={[styles.sortChip, sort === value && styles.sortChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: sort === value }}
              >
                <Text style={[styles.sortText, sort === value && styles.sortTextActive]}>{sortLabel(value)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={[styles.priceRow, ar && styles.rtl]}>
          <TextInput value={minPrice} onChangeText={(v) => { setMinPrice(v.replace(/\D/g, '')); setPage(1) }} inputMode="numeric"
            placeholder={ar ? 'من (ج.م)' : 'Min EGP'} placeholderTextColor={colors.textMuted}
            style={[styles.priceInput, ar && styles.textRight]} />
          <TextInput value={maxPrice} onChangeText={(v) => { setMaxPrice(v.replace(/\D/g, '')); setPage(1) }} inputMode="numeric"
            placeholder={ar ? 'إلى (ج.م)' : 'Max EGP'} placeholderTextColor={colors.textMuted}
            style={[styles.priceInput, ar && styles.textRight]} />
        </View>
      </View>

      {loading && !data ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primaryLight} />
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      ) : loadError && !data ? (
        <View style={styles.empty}>
          <Feather name="wifi-off" size={24} color={colors.textMuted} />
          <Text style={styles.emptyText}>{t('loadError')}</Text>
          <TouchableOpacity style={styles.retry} onPress={() => { setLoading(true); void load(1, false) }}>
            <Text style={styles.retryText}>{t('tryAgain')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={data?.products || []}
          keyExtractor={(product) => product.id}
          numColumns={2}
          columnWrapperStyle={styles.productRow}
          renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { id: item.id })} />}
          onEndReached={loadNextPage}
          onEndReachedThreshold={0.45}
          contentContainerStyle={styles.productList}
          ListEmptyComponent={(
            <View style={styles.empty}>
              <Feather name="search" size={24} color={colors.textMuted} />
              <Text style={styles.emptyText}>{t('noProducts')}</Text>
            </View>
          )}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primaryLight} style={styles.footerLoader} /> : null}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  )
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.categoryChip, active && styles.categoryChipActive]} activeOpacity={0.82}>
      <Text style={[styles.categoryText, active && styles.categoryTextActive]} numberOfLines={1}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  headingCopy: { flex: 1 },
  title: { color: colors.text, fontSize: 26, lineHeight: 32, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { color: colors.textMuted, fontSize: 11, lineHeight: 16, marginTop: 4, paddingEnd: 10 },
  resultCount: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  resultCountText: { color: colors.textDim, fontSize: 10, fontWeight: '800' },
  searchWrap: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: spacing.lg, paddingHorizontal: 13, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 10 },
  search: { flex: 1, minWidth: 0, color: colors.text, fontSize: 13, paddingVertical: 10 },
  filters: { paddingBottom: 4 },
  chips: { gap: 7, paddingHorizontal: spacing.lg, paddingVertical: 5 },
  categoryChip: { maxWidth: 155, minHeight: 32, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  categoryChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryText: { color: colors.textDim, fontSize: 10, fontWeight: '700' },
  categoryTextActive: { color: colors.white },
  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.lg, paddingTop: 6, paddingBottom: 8 },
  conditionGroup: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  conditionChip: { minHeight: 30, justifyContent: 'center', paddingHorizontal: 9, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  conditionChipActive: { backgroundColor: colors.surfaceRaised, borderColor: 'rgba(118,168,255,0.42)' },
  conditionText: { color: colors.textMuted, fontSize: 9, fontWeight: '700' },
  conditionTextActive: { color: colors.primaryLight },
  sortOptions: { gap: 5 },
  sortChip: { minHeight: 30, justifyContent: 'center', paddingHorizontal: 9, borderRadius: radius.pill, backgroundColor: colors.card },
  sortChipActive: { backgroundColor: 'rgba(128,116,242,0.16)' },
  sortText: { color: colors.textMuted, fontSize: 9, fontWeight: '700' },
  sortTextActive: { color: colors.accentLight },
  priceRow: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 8 },
  priceInput: { flex: 1, minHeight: 32, paddingHorizontal: 10, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, color: colors.text, fontSize: 11 },
  productList: { paddingHorizontal: 10, paddingBottom: 24, flexGrow: 1 },
  productRow: { justifyContent: 'flex-start' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: colors.textMuted, fontSize: 11 },
  empty: { flex: 1, minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyText: { color: colors.textMuted, fontSize: 12, textAlign: 'center', paddingHorizontal: 25 },
  retry: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.surfaceRaised, borderRadius: radius.pill },
  retryText: { color: colors.primaryLight, fontSize: 11, fontWeight: '800' },
  footerLoader: { marginVertical: 16 },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
