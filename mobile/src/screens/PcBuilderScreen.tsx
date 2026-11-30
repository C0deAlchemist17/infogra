import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { fetchPcComponents, formatPrice, PcBuilderItem, PcBuildValidation, PcBuilderSlot, validatePcBuild, whatsappLink } from '../api'
import { useI18n } from '../i18n'
import { Eyebrow } from '../components/Primitives'
import { colors, radius, spacing } from '../theme'

const SLOTS: { key: PcBuilderSlot; ar: string; en: string; icon: React.ComponentProps<typeof Feather>['name'] }[] = [
  { key: 'cpu', ar: 'المعالج', en: 'CPU', icon: 'cpu' },
  { key: 'motherboard', ar: 'اللوحة الأم', en: 'Motherboard', icon: 'grid' },
  { key: 'ram', ar: 'الذاكرة', en: 'RAM', icon: 'layers' },
  { key: 'gpu', ar: 'كارت الشاشة', en: 'GPU', icon: 'monitor' },
  { key: 'storage', ar: 'التخزين', en: 'Storage', icon: 'database' },
  { key: 'psu', ar: 'مزود الطاقة', en: 'PSU', icon: 'zap' },
  { key: 'case', ar: 'الكيسة', en: 'Case', icon: 'box' },
  { key: 'cooler', ar: 'التبريد', en: 'Cooler', icon: 'wind' },
  { key: 'fans', ar: 'مراوح الكيسة', en: 'Case fans', icon: 'wind' },
]

export default function PcBuilderScreen() {
  const { t, locale } = useI18n()
  const ar = locale === 'ar'
  const [activeSlot, setActiveSlot] = useState<PcBuilderSlot>('cpu')
  const [build, setBuild] = useState<Record<string, PcBuilderItem>>({})
  const [items, setItems] = useState<PcBuilderItem[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [search, setSearch] = useState('')
  const [pcBrand, setPcBrand] = useState('all')
  const [pcSort, setPcSort] = useState('default')
  const [pcInStock, setPcInStock] = useState(false)
  const [pcHideConflicts, setPcHideConflicts] = useState(false)
  const [pcMinPrice, setPcMinPrice] = useState('')
  const [pcMaxPrice, setPcMaxPrice] = useState('')
  const [pcBrands, setPcBrands] = useState<string[]>([])
  const [validation, setValidation] = useState<PcBuildValidation | null>(null)
  const [validationError, setValidationError] = useState(false)
  const [validating, setValidating] = useState(false)
  const requestId = useRef(0)

  const buildJson = JSON.stringify(Object.fromEntries(Object.entries(build).map(([key, item]) => [key, item.id])))
  // Mirrors the API rule: compatibility filtering needs another slot selected.
  const hasCompatContext = activeSlot !== 'fans' && Object.keys(build).some((key) => key !== activeSlot)

  const load = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setLoadError(false)
    try {
      const response = await fetchPcComponents(activeSlot, {
        search: search || undefined,
        brand: pcBrand,
        minPrice: pcMinPrice ? Number(pcMinPrice) : undefined,
        maxPrice: pcMaxPrice ? Number(pcMaxPrice) : undefined,
        inStock: pcInStock,
        hideConflicts: hasCompatContext && pcHideConflicts,
        sort: pcSort,
        build: buildJson,
      })
      if (currentRequestId === requestId.current) {
        setItems(response.products || [])
        setPcBrands(response.filters?.brands || [])
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error('Unable to load PC components.', error)
        setLoadError(true)
      }
    } finally {
      if (currentRequestId === requestId.current) setLoading(false)
    }
  }, [activeSlot, search, buildJson, hasCompatContext, pcBrand, pcSort, pcInStock, pcHideConflicts, pcMinPrice, pcMaxPrice])

  useEffect(() => {
    const timeout = setTimeout(() => void load(), 300)
    return () => clearTimeout(timeout)
  }, [load])

  const total = Object.values(build).reduce((sum, item) => sum + Number(item.price), 0)
  const selectedCount = Object.keys(build).length

  const doValidate = async () => {
    setValidating(true)
    setValidationError(false)
    try {
      const result = await validatePcBuild(Object.fromEntries(Object.entries(build).map(([key, item]) => [key, item.id])))
      setValidation(result)
    } catch (error) {
      console.error('Unable to validate the PC build.', error)
      setValidationError(true)
    } finally {
      setValidating(false)
    }
  }

  const buildDescription = () => {
    const lines = Object.entries(build).map(([slot, item]) => `• ${SLOTS.find((component) => component.key === slot)?.[ar ? 'ar' : 'en']}: ${item.name} — ${formatPrice(item.price)}`)
    return `${ar ? 'تجميعة INFOGRA' : 'INFOGRA PC build'}\n${lines.join('\n')}\n${ar ? 'الإجمالي' : 'Total'}: ${formatPrice(total)}`
  }

  const orderBuild = async () => {
    try {
      await Linking.openURL(whatsappLink(`${ar ? 'مرحبًا، أريد طلب التجميعة التالية:' : 'Hello, I would like to order this build:'}\n${buildDescription()}`))
    } catch (error) {
      console.error('Unable to open WhatsApp for the PC build.', error)
      Alert.alert(ar ? 'تعذر فتح واتساب' : 'Could not open WhatsApp', ar ? 'حاول مرة أخرى أو شارك تفاصيل التجميعة.' : 'Try again or share your build details.')
    }
  }

  const shareBuild = async () => {
    try {
      await Share.share({ message: buildDescription() })
    } catch (error) {
      console.error('Unable to share the PC build.', error)
      Alert.alert(ar ? 'تعذرت المشاركة' : 'Unable to share', ar ? 'حاول مرة أخرى.' : 'Please try again.')
    }
  }

  const clearBuild = () => {
    setBuild({})
    setValidation(null)
    setValidationError(false)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, ar && styles.rtl]}>
        <View style={styles.headerIcon}><Feather name="cpu" size={20} color={colors.primaryLight} /></View>
        <View style={styles.headerCopy}>
          <Eyebrow>{ar ? 'خصص جهازك' : 'MAKE IT YOURS'}</Eyebrow>
          <Text style={[styles.title, ar && styles.textRight]}>{t('buildTitle')}</Text>
        </View>
      </View>

      <ScrollView horizontal style={styles.slotScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slotRow}>
        {SLOTS.map((slot) => {
          const selected = build[slot.key]
          const active = activeSlot === slot.key
          return (
            <TouchableOpacity
              key={slot.key}
              onPress={() => setActiveSlot(slot.key)}
              style={[styles.slotChip, active && styles.slotActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Feather name={slot.icon} size={15} color={active ? colors.white : colors.textDim} />
              <Text style={[styles.slotText, active && styles.slotTextActive]}>{ar ? slot.ar : slot.en}</Text>
              {selected ? <View style={styles.selectedDot} /> : null}
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      <View style={styles.summary}>
        <View style={styles.summaryMain}>
          <View style={styles.summaryCopy}>
            <Text style={[styles.summaryLabel, ar && styles.textRight]}>{ar ? 'إجمالي التجميعة' : 'Build total'}</Text>
            <Text style={styles.summaryTotal}>{formatPrice(total)}</Text>
          </View>
          <View style={styles.summaryActions}>
            <TouchableOpacity
              style={[styles.validateButton, selectedCount === 0 && styles.disabledButton]}
              onPress={() => void doValidate()}
              disabled={validating || selectedCount === 0}
              accessibilityRole="button"
            >
              {validating ? <ActivityIndicator color={colors.white} size="small" /> : <Feather name="check-circle" size={14} color={colors.white} />}
              <Text style={styles.validateText}>{t('validate')}</Text>
            </TouchableOpacity>
            {selectedCount > 0 ? (
              <TouchableOpacity onPress={clearBuild} style={styles.clearButton} accessibilityRole="button">
                <Feather name="trash-2" size={14} color={colors.danger} />
                <Text style={styles.clearText}>{t('clearBuild')}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
        <View style={[styles.progressRow, ar && styles.rtl]}>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${(selectedCount / SLOTS.length) * 100}%` }]} /></View>
          <Text style={styles.progressText}>{selectedCount}/{SLOTS.length} {ar ? 'مكونات' : 'components'}</Text>
        </View>
      </View>

      {validation ? (
        <View style={styles.validationCard}>
          <View style={[styles.validationHeading, ar && styles.rtl]}>
            <Feather name="shield" size={15} color={colors.primaryLight} />
            <Text style={[styles.validationTitle, ar && styles.textRight]}>{ar ? 'نتيجة فحص التوافق' : 'Compatibility check'}</Text>
            <Text style={[styles.overall, validation.overall === 'compatible' ? styles.goodText : validation.overall === 'issues' ? styles.badText : styles.warnText]}>
              {validation.overall === 'compatible' ? t('compatible') : validation.overall === 'issues' ? t('incompatible') : t('unverified')}
            </Text>
          </View>
          {validation.checks?.slice(0, 3).map((check, index) => (
            <View key={index} style={[styles.checkRow, ar && styles.rtl]}>
              <Feather
                name={check.status === 'pass' ? 'check-circle' : check.status === 'fail' ? 'x-circle' : 'help-circle'}
                size={14}
                color={check.status === 'pass' ? colors.success : check.status === 'fail' ? colors.danger : colors.warning}
              />
              <Text style={[styles.checkText, ar && styles.textRight]}>{ar ? check.messageAr || check.messageEn : check.messageEn || check.messageAr}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {validationError ? (
        <View style={[styles.inlineError, ar && styles.rtl]}>
          <Feather name="alert-circle" size={15} color={colors.warning} />
          <Text style={[styles.inlineErrorText, ar && styles.textRight]}>{ar ? 'تعذر فحص التوافق الآن. حاول مرة أخرى.' : 'Compatibility could not be checked. Please try again.'}</Text>
        </View>
      ) : null}

      <View style={styles.catalogHeader}>
        <Text style={[styles.catalogTitle, ar && styles.textRight]}>{ar ? 'اختر المكونات' : 'Choose components'}</Text>
        <Text style={[styles.catalogSubtitle, ar && styles.textRight]}>{ar ? 'تصفح القطع المتاحة لهذا القسم' : 'Browse available parts for this category'}</Text>
      </View>
      <View style={[styles.searchWrap, ar && styles.rtl]}>
        <Feather name="search" size={16} color={colors.textMuted} />
        <TextInput
          style={[styles.search, ar && styles.textRight]}
          placeholder={t('searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search ? <TouchableOpacity onPress={() => setSearch('')} accessibilityRole="button" accessibilityLabel={t('clear')}><Feather name="x-circle" size={15} color={colors.textMuted} /></TouchableOpacity> : null}
      </View>

      {/* Component filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
        <PcChip label={ar ? 'الكل' : 'All'} active={pcBrand === 'all'} onPress={() => setPcBrand('all')} />
        {pcBrands.map((b) => (
          <PcChip key={b} label={b} active={pcBrand === b} onPress={() => setPcBrand(pcBrand === b ? 'all' : b)} />
        ))}
      </ScrollView>
      <View style={[styles.filterRow, ar && styles.rtl]}>
        {([['default', ar ? 'الافتراضي' : 'Default'], ['price-low', ar ? 'السعر ↑' : 'Price ↑'], ['price-high', ar ? 'السعر ↓' : 'Price ↓'], ['name-asc', ar ? 'الاسم' : 'Name']] as const).map(([value, label]) => (
          <TouchableOpacity key={value} onPress={() => setPcSort(value)}
            style={[styles.filterChip, pcSort === value && styles.filterChipActive]} accessibilityRole="button">
            <Text style={[styles.filterChipText, pcSort === value && styles.filterChipTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={() => setPcInStock((v) => !v)}
          style={[styles.filterChip, pcInStock && styles.filterChipActive]} accessibilityRole="button">
          <Text style={[styles.filterChipText, pcInStock && styles.filterChipTextActive]}>{ar ? 'المتوفر' : 'In stock'}</Text>
        </TouchableOpacity>
        {hasCompatContext ? (
          <TouchableOpacity onPress={() => setPcHideConflicts((v) => !v)}
            style={[styles.filterChip, pcHideConflicts && styles.filterChipActive]} accessibilityRole="button">
            <Text style={[styles.filterChipText, pcHideConflicts && styles.filterChipTextActive]}>{ar ? 'إخفاء التعارضات' : 'Hide conflicts'}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <View style={[styles.priceRow, ar && styles.rtl]}>
        <TextInput value={pcMinPrice} onChangeText={(v) => setPcMinPrice(v.replace(/\D/g, ''))} inputMode="numeric"
          placeholder={ar ? 'من (ج.م)' : 'Min EGP'} placeholderTextColor={colors.textMuted}
          style={[styles.priceInput, ar && styles.textRight]} />
        <TextInput value={pcMaxPrice} onChangeText={(v) => setPcMaxPrice(v.replace(/\D/g, ''))} inputMode="numeric"
          placeholder={ar ? 'إلى (ج.م)' : 'Max EGP'} placeholderTextColor={colors.textMuted}
          style={[styles.priceInput, ar && styles.textRight]} />
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator color={colors.primaryLight} />
          <Text style={styles.stateText}>{t('loading')}</Text>
        </View>
      ) : loadError ? (
        <View style={styles.centerState}>
          <Feather name="wifi-off" size={23} color={colors.textMuted} />
          <Text style={styles.stateTitle}>{ar ? 'تعذر تحميل القطع' : 'Parts could not be loaded'}</Text>
          <Text style={styles.stateText}>{ar ? 'تحقق من اتصالك ثم أعد المحاولة.' : 'Check your connection, then try again.'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => void load()} accessibilityRole="button">
            <Feather name="refresh-cw" size={14} color={colors.white} />
            <Text style={styles.retryText}>{t('tryAgain')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.productList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const selected = build[activeSlot]?.id === item.id
            return (
              <TouchableOpacity
                style={[styles.productCard, selected && styles.productCardSelected, ar && styles.rtl]}
                onPress={() => {
                  setBuild((current) => ({ ...current, [activeSlot]: item }))
                  setValidation(null)
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <View style={styles.productImageBox}>
                  {item.image ? <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="contain" /> : <Feather name="cpu" size={20} color={colors.textMuted} />}
                </View>
                <View style={styles.productInfo}>
                  <Text style={[styles.productName, ar && styles.textRight]} numberOfLines={2}>{item.name}</Text>
                  <Text style={[styles.productPrice, ar && styles.textRight]}>{formatPrice(item.price)}</Text>
                  {item.compat && item.compat !== 'unknown' ? (
                    <View style={[styles.compatRow, ar && styles.rtl]}>
                      <Feather name={item.compat === 'pass' ? 'check-circle' : 'alert-circle'} size={12} color={item.compat === 'pass' ? colors.success : colors.danger} />
                      <Text style={[styles.compatText, { color: item.compat === 'pass' ? colors.success : colors.danger }]}>{item.compat === 'pass' ? t('compatible') : t('incompatible')}</Text>
                    </View>
                  ) : null}
                  {item.compatReason ? <Text style={[styles.compatReason, ar && styles.textRight]} numberOfLines={2}>{item.compatReason}</Text> : null}
                </View>
                <View style={[styles.selectControl, selected && styles.selectControlActive]}>
                  <Feather name={selected ? 'check' : 'plus'} size={15} color={selected ? colors.white : colors.primaryLight} />
                </View>
              </TouchableOpacity>
            )
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="search" size={22} color={colors.textMuted} />
              <Text style={styles.emptyText}>{t('noResults')}</Text>
            </View>
          }
        />
      )}

      {selectedCount > 0 ? (
        <View style={[styles.footer, ar && styles.rtl]}>
          <TouchableOpacity style={styles.shareButton} onPress={() => void shareBuild()} accessibilityRole="button">
            <Feather name="share-2" size={15} color={colors.textDim} />
            <Text style={styles.shareText}>{t('share')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.orderButton, ar && styles.rtl]} onPress={() => void orderBuild()} accessibilityRole="button">
            <Feather name="message-circle" size={16} color={colors.white} />
            <Text style={styles.orderText}>{t('whatsappOrder')}</Text>
            <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={15} color={colors.white} />
          </TouchableOpacity>
        </View>
      ) : null}
    </SafeAreaView>
  )
}

function PcChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.pcChip, active && styles.pcChipActive]} activeOpacity={0.82}>
      <Text style={[styles.pcChipText, active && styles.pcChipTextActive]} numberOfLines={1}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerIcon: { width: 43, height: 43, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.14)', borderWidth: 1, borderColor: 'rgba(118,168,255,0.2)' },
  headerCopy: { flex: 1 },
  title: { color: colors.text, fontSize: 20, fontWeight: '900' },
  slotScroll: { height: 55, flexGrow: 0, flexShrink: 0 },
  slotRow: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: 8 },
  slotChip: { position: 'relative', flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 39, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  slotActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotText: { color: colors.textDim, fontSize: 10, fontWeight: '700' },
  slotTextActive: { color: colors.white },
  selectedDot: { position: 'absolute', top: 5, end: 5, width: 5, height: 5, borderRadius: radius.pill, backgroundColor: colors.success },
  summary: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, padding: 12, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  summaryMain: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  summaryCopy: { flex: 1 },
  summaryLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },
  summaryTotal: { color: colors.text, fontSize: 19, fontWeight: '900', marginTop: 3 },
  summaryActions: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  validateButton: { minHeight: 37, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 11, backgroundColor: colors.primary },
  disabledButton: { opacity: 0.4 },
  validateText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  clearButton: { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 5 },
  clearText: { color: colors.danger, fontSize: 10, fontWeight: '700' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  progressTrack: { flex: 1, height: 4, overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.primaryLight },
  progressText: { color: colors.textMuted, fontSize: 9, fontWeight: '700' },
  validationCard: { marginHorizontal: spacing.lg, marginBottom: 8, padding: 11, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  validationHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 7 },
  validationTitle: { flex: 1, color: colors.text, fontSize: 11, fontWeight: '800' },
  overall: { fontSize: 9, fontWeight: '800' },
  goodText: { color: colors.success },
  badText: { color: colors.danger },
  warnText: { color: colors.warning },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, marginTop: 5 },
  checkText: { flex: 1, color: colors.textDim, fontSize: 10, lineHeight: 15 },
  inlineError: { flexDirection: 'row', alignItems: 'center', gap: 7, marginHorizontal: spacing.lg, marginBottom: 8 },
  inlineErrorText: { flex: 1, color: colors.warning, fontSize: 10 },
  catalogHeader: { paddingHorizontal: spacing.lg, paddingTop: 5, paddingBottom: 8 },
  catalogTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  catalogSubtitle: { color: colors.textMuted, fontSize: 9, marginTop: 3 },
  searchWrap: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 9, marginHorizontal: spacing.lg, marginBottom: 8, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  search: { flex: 1, minHeight: 40, color: colors.text, fontSize: 11, paddingVertical: 8 },
  filterChips: { gap: 6, paddingHorizontal: spacing.lg, paddingBottom: 6 },
  pcChip: { maxWidth: 140, minHeight: 28, justifyContent: 'center', paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  pcChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pcChipText: { color: colors.textDim, fontSize: 9, fontWeight: '700' },
  pcChipTextActive: { color: colors.white },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, paddingHorizontal: spacing.lg, paddingBottom: 6 },
  filterChip: { minHeight: 28, justifyContent: 'center', paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterChipText: { color: colors.textDim, fontSize: 9, fontWeight: '700' },
  filterChipTextActive: { color: colors.white },
  priceRow: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 8 },
  priceInput: { flex: 1, minHeight: 34, paddingHorizontal: 10, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, color: colors.text, fontSize: 11 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  stateTitle: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 12 },
  stateText: { color: colors.textMuted, fontSize: 10, textAlign: 'center', marginTop: 7 },
  retryButton: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14, paddingHorizontal: 14, borderRadius: 11, backgroundColor: colors.primary },
  retryText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  productList: { paddingHorizontal: spacing.lg, paddingBottom: 18 },
  productCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, marginBottom: 8, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  productCardSelected: { borderColor: colors.primaryLight, backgroundColor: 'rgba(52,120,246,0.09)' },
  productImageBox: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 11, backgroundColor: colors.surface },
  productImage: { width: '100%', height: '100%' },
  productInfo: { flex: 1, minWidth: 0 },
  productName: { color: colors.text, fontSize: 10, lineHeight: 15, fontWeight: '700' },
  productPrice: { color: colors.primaryLight, fontSize: 12, fontWeight: '900', marginTop: 4 },
  compatRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  compatText: { fontSize: 9, fontWeight: '700' },
  compatReason: { color: colors.textMuted, fontSize: 9, lineHeight: 13, marginTop: 3 },
  selectControl: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  selectControlActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  emptyState: { alignItems: 'center', paddingVertical: 35, gap: 10 },
  emptyText: { color: colors.textMuted, fontSize: 11 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: spacing.lg, paddingTop: 9, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  shareButton: { minHeight: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  shareText: { color: colors.textDim, fontSize: 10, fontWeight: '700' },
  orderButton: { flex: 1, minHeight: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.md, backgroundColor: '#168A69' },
  orderText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
