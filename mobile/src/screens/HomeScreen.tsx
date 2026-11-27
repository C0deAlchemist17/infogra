import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { fetchProducts, Product, ProductListResponse } from '../api'
import { colors } from '../theme'
import { useI18n, CATEGORY_AR, CATEGORY_EN } from '../i18n'
import { useCart } from '../cart'
import ProductCard from '../components/ProductCard'

const QUICK_CATS = ['laptops', 'phones', 'security-systems', 'graphics-cards', 'monitors', 'speakers', 'desktops', 'accessories']

export default function HomeScreen({ navigation }: any) {
  const { t, locale } = useI18n()
  const { count } = useCart()
  const [data, setData] = useState<ProductListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetchProducts({ limit: 12, sort: 'newest' })
      setData(res)
    } catch (e) { console.warn(e) } finally { setLoading(false); setRefreshing(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const goStore = (category?: string, search?: string) =>
    navigation.navigate('StoreTab', { category, search })

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>INFOGRA</Text>
          <Text style={styles.tagline}>{t('tagline')}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.cartBtn}>
          <Text style={styles.cartIcon}>🛒{count > 0 ? ` (${count})` : ''}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.search} onPress={() => goStore(undefined, query || undefined)}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder={t('searchPlaceholder')}
          placeholderTextColor={colors.textDim}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => goStore(undefined, query)}
          returnKeyType="search"
        />
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>{t('categories')}</Text>
      <FlatList
        horizontal
        data={QUICK_CATS}
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.catChip} onPress={() => goStore(item)}>
            <Text style={styles.catText}>{locale === 'ar' ? CATEGORY_AR[item] : CATEGORY_EN[item]}</Text>
          </TouchableOpacity>
        )}
      />

      <View style={styles.rowBetween}>
        <Text style={styles.sectionTitle}>{locale === 'ar' ? 'وصل حديثاً' : 'New Arrivals'}</Text>
        <TouchableOpacity onPress={() => goStore()}><Text style={styles.seeAll}>{locale === 'ar' ? 'عرض الكل' : 'See all'}</Text></TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator color={colors.primaryLight} style={{ marginTop: 30 }} /> : (
        <FlatList
          data={data?.products || []}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load() }} tintColor={colors.primaryLight} />}
          renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { id: item.id })} />}
          ListEmptyComponent={<Text style={styles.empty}>{t('noResults')}</Text>}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  logo: { color: colors.text, fontSize: 24, fontWeight: '900', letterSpacing: 1 },
  tagline: { color: colors.textDim, fontSize: 12, marginTop: 2 },
  cartBtn: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10 },
  cartIcon: { fontSize: 18 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, marginHorizontal: 16, marginBottom: 14, paddingHorizontal: 14 },
  searchIcon: { fontSize: 16, marginEnd: 8 },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 13, fontSize: 15 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800', paddingHorizontal: 16, marginBottom: 10, marginTop: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  seeAll: { color: colors.primaryLight, fontSize: 13, fontWeight: '700' },
  catChip: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9, marginEnd: 8 },
  catText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  empty: { color: colors.textDim, textAlign: 'center', marginTop: 40 },
})
