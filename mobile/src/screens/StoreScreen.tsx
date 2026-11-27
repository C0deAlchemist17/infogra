import React, { useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { fetchProducts, Product, ProductListResponse } from '../api'
import { colors } from '../theme'
import { useI18n, CATEGORY_AR, CATEGORY_EN } from '../i18n'
import ProductCard from '../components/ProductCard'

export default function StoreScreen({ navigation, route }: any) {
  const { t, locale } = useI18n()
  const [data, setData] = useState<ProductListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState(route.params?.search || '')
  const [debounced, setDebounced] = useState(search)
  const [category, setCategory] = useState(route.params?.category || 'all')
  const [condition, setCondition] = useState('all')
  const [sort, setSort] = useState('default')
  const [page, setPage] = useState(1)
  const debounceRef = useRef<any>(null)

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => { setDebounced(search); setPage(1) }, 400)
    return () => clearTimeout(debounceRef.current)
  }, [search])

  const load = useCallback(async (pg: number, append: boolean) => {
    try {
      const res = await fetchProducts({
        search: debounced || undefined, category, condition: condition === 'all' ? undefined : condition,
        sort: sort === 'default' ? undefined : sort, page: pg, limit: 24,
      })
      setData((prev) => (append && prev ? { ...res, products: [...prev.products, ...res.products] } : res))
    } catch (e) { console.warn(e) } finally { setLoading(false); setLoadingMore(false) }
  }, [debounced, category, condition, sort])

  useEffect(() => { setLoading(true); load(1, false) }, [load])

  const onEnd = () => {
    if (!data || page >= data.pagination.totalPages || loadingMore) return
    setLoadingMore(true)
    const next = page + 1
    setPage(next)
    load(next, true)
  }

  const facets = data?.facets
  const catOptions = (facets?.categories || []).map((c) => c.category)
  const CONDITIONS = ['all', 'new', 'used']
  const SORTS = ['default', 'price-low', 'price-high', 'name-asc', 'newest']

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          placeholder={t('searchPlaceholder')}
          placeholderTextColor={colors.textDim}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label={t('all')} active={category === 'all'} onPress={() => { setCategory('all'); setPage(1) }} />
        {catOptions.map((c) => (
          <Chip key={c} label={locale === 'ar' ? CATEGORY_AR[c] || c : CATEGORY_EN[c] || c} active={category === c} onPress={() => { setCategory(category === c ? 'all' : c); setPage(1) }} />
        ))}
      </ScrollView>

      <View style={styles.filterRow}>
        {CONDITIONS.map((c) => (
          <TouchableOpacity key={c} style={[styles.miniChip, condition === c && styles.miniChipActive]} onPress={() => { setCondition(c); setPage(1) }}>
            <Text style={[styles.miniText, condition === c && styles.miniTextActive]}>{c === 'all' ? t('all') : c === 'new' ? t('new_') : t('used')}</Text>
          </TouchableOpacity>
        ))}
        <View style={{ flex: 1 }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {SORTS.map((s) => (
            <TouchableOpacity key={s} onPress={() => setSort(s)} style={{ marginStart: 8 }}>
              <Text style={[styles.sortText, sort === s && { color: colors.primaryLight }]}>{s === 'default' ? t('sort') : s.replace('_', ' ')}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primaryLight} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data?.products || []}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: 30 }}
          onEndReached={onEnd}
          onEndReachedThreshold={0.4}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primaryLight} /> : null}
          ListEmptyComponent={<Text style={styles.empty}>{t('noResults')}</Text>}
          renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { id: item.id })} />}
        />
      )}
    </SafeAreaView>
  )
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]} numberOfLines={1}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  searchWrap: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  search: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15 },
  chips: { paddingHorizontal: 12, paddingVertical: 6 },
  chip: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, marginEnd: 8 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textDim, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  filterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  miniChip: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, marginEnd: 8 },
  miniChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  miniText: { color: colors.textDim, fontSize: 12, fontWeight: '600' },
  miniTextActive: { color: '#fff' },
  sortText: { color: colors.textDim, fontSize: 12, fontWeight: '600' },
  empty: { color: colors.textDim, textAlign: 'center', marginTop: 50 },
})
