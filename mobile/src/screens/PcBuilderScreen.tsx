import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, FlatList, TextInput, StyleSheet, ActivityIndicator, ScrollView, Image, Linking, Share } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { fetchPcComponents, validatePcBuild, PcBuilderItem, whatsappLink, formatPrice } from '../api'
import { colors } from '../theme'
import { useI18n } from '../i18n'

const SLOTS = [
  { key: 'cpu', ar: 'المعالج', en: 'CPU', icon: '⚙️' },
  { key: 'motherboard', ar: 'اللوحة الأم', en: 'Motherboard', icon: '🔧' },
  { key: 'ram', ar: 'الذاكرة', en: 'RAM', icon: '🧠' },
  { key: 'gpu', ar: 'كارت الشاشة', en: 'GPU', icon: '🎮' },
  { key: 'storage', ar: 'التخزين', en: 'Storage', icon: '💾' },
  { key: 'psu', ar: 'مزود الطاقة', en: 'PSU', icon: '🔌' },
  { key: 'case', ar: 'الكيسة', en: 'Case', icon: '📦' },
  { key: 'cooler', ar: 'التبريد', en: 'Cooler', icon: '❄️' },
]

export default function PcBuilderScreen() {
  const { t, locale } = useI18n()
  const ar = locale === 'ar'
  const [activeSlot, setActiveSlot] = useState('cpu')
  const [build, setBuild] = useState<Record<string, PcBuilderItem>>({})
  const [items, setItems] = useState<PcBuilderItem[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [validation, setValidation] = useState<any>(null)
  const [validating, setValidating] = useState(false)

  const buildJson = JSON.stringify(Object.fromEntries(Object.entries(build).map(([k, v]) => [k, v.id])))

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchPcComponents(activeSlot, { search: search || undefined, build: buildJson })
      setItems(res.products || [])
    } catch (e) { console.warn(e) } finally { setLoading(false) }
  }, [activeSlot, search, buildJson])

  useEffect(() => { const id = setTimeout(load, 300); return () => clearTimeout(id) }, [load])

  const total = Object.values(build).reduce((s, i) => s + Number(i.price), 0)

  const doValidate = async () => {
    setValidating(true)
    try {
      const res = await validatePcBuild(Object.fromEntries(Object.entries(build).map(([k, v]) => [k, v.id])))
      setValidation(res)
    } catch (e) { console.warn(e) } finally { setValidating(false) }
  }

  const waMsg = () => {
    const lines = Object.entries(build).map(([slot, i]) => `• ${SLOTS.find((s) => s.key === slot)?.[ar ? 'ar' : 'en']}: ${i.name} — ${formatPrice(i.price)}`)
    return `${ar ? 'مرحبًا، أريد طلب تجميعة الجهاز التالية:' : 'Hello, I would like to order this PC build:'}\n${lines.join('\n')}\n${ar ? 'الإجمالي' : 'Total'}: ${formatPrice(total)}\n— INFOGRA PC Builder`
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slotRow}>
        {SLOTS.map((s) => {
          const sel = build[s.key]
          return (
            <TouchableOpacity key={s.key} onPress={() => setActiveSlot(s.key)} style={[styles.slotChip, activeSlot === s.key && styles.slotActive]}>
              <Text style={{ fontSize: 16 }}>{s.icon}</Text>
              <Text style={[styles.slotText, activeSlot === s.key && { color: '#fff' }]}>{ar ? s.ar : s.en}</Text>
              {sel && <View style={styles.selDot} />}
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      <View style={styles.summary}>
        <View style={{ flex: 1 }}>
          <Text style={styles.summaryLabel}>{ar ? 'إجمالي التجميعة' : 'Build total'}</Text>
          <Text style={styles.summaryTotal}>{formatPrice(total)}</Text>
        </View>
        <TouchableOpacity style={styles.validateBtn} onPress={doValidate} disabled={validating || !Object.keys(build).length}>
          {validating ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.validateText}>{t('validate')}</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.clearBtn} onPress={() => { setBuild({}); setValidation(null) }}><Text style={styles.clearText}>{t('clearBuild')}</Text></TouchableOpacity>
      </View>

      {validation && (
        <View style={styles.checks}>
          {(validation.checks || []).slice(0, 8).map((c: any, i: number) => (
            <View key={i} style={styles.checkRow}>
              <Text style={{ color: c.status === 'pass' ? colors.success : c.status === 'fail' ? colors.danger : colors.warning, fontWeight: '800' }}>
                {c.status === 'pass' ? '✓' : c.status === 'fail' ? '✗' : '?'}
              </Text>
              <Text style={styles.checkText}>{ar ? c.messageAr || c.messageEn : c.messageEn || c.messageAr}</Text>
            </View>
          ))}
          <Text style={styles.overall}>{validation.overall === 'compatible' ? t('compatible') : validation.overall === 'issues' ? t('incompatible') : t('unverified')}</Text>
        </View>
      )}

      <TextInput style={styles.search} placeholder={t('searchPlaceholder')} placeholderTextColor={colors.textDim} value={search} onChangeText={setSearch} />

      {loading ? <ActivityIndicator color={colors.primaryLight} style={{ marginTop: 30 }} /> : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 10, paddingBottom: 40 }}
          renderItem={({ item }) => {
            const selected = build[activeSlot]?.id === item.id
            return (
              <TouchableOpacity
                style={[styles.item, selected && { borderColor: colors.primary }]}
                onPress={() => setBuild((b) => ({ ...b, [activeSlot]: item }))}
              >
                <View style={styles.itemImg}>{item.image ? <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} resizeMode="contain" /> : <Text>📦</Text>}</View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
                  {item.compat && item.compat !== 'unknown' && (
                    <Text style={{ color: item.compat === 'pass' ? colors.success : item.compat === 'fail' ? colors.danger : colors.warning, fontSize: 11, fontWeight: '700' }}>
                      {item.compat === 'pass' ? t('compatible') : item.compat === 'fail' ? t('incompatible') : t('unverified')}
                    </Text>
                  )}
                </View>
                {selected && <Text style={{ color: colors.primaryLight, fontSize: 18 }}>✓</Text>}
              </TouchableOpacity>
            )
          }}
          ListEmptyComponent={<Text style={styles.empty}>{t('noResults')}</Text>}
        />
      )}

      {Object.keys(build).length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerCount}>{Object.keys(build).length} {ar ? 'مكونات' : 'components'}</Text>
          <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(whatsappLink(waMsg()))}>
            <Text style={styles.waText}>{t('whatsappOrder')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  slotRow: { padding: 10, gap: 8 },
  slotChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 },
  slotActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotText: { color: colors.textDim, fontSize: 12, fontWeight: '700' },
  selDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accentLight },
  summary: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginBottom: 8, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12, gap: 8 },
  summaryLabel: { color: colors.textDim, fontSize: 11 },
  summaryTotal: { color: colors.text, fontSize: 18, fontWeight: '900' },
  validateBtn: { backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  validateText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  clearBtn: { paddingHorizontal: 8 },
  clearText: { color: colors.danger, fontSize: 12, fontWeight: '700' },
  checks: { marginHorizontal: 12, marginBottom: 8, backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 10 },
  checkRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginBottom: 4 },
  checkText: { color: colors.textDim, fontSize: 12, flex: 1 },
  overall: { color: colors.text, fontWeight: '800', marginTop: 6, fontSize: 13 },
  search: { marginHorizontal: 12, marginBottom: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, color: colors.text, paddingHorizontal: 14, paddingVertical: 10 },
  item: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 10, marginBottom: 8, alignItems: 'center' },
  itemImg: { width: 56, height: 56, borderRadius: 10, backgroundColor: '#0d1530', alignItems: 'center', justifyContent: 'center', marginEnd: 10 },
  itemName: { color: colors.text, fontSize: 13, fontWeight: '600' },
  itemPrice: { color: colors.primaryLight, fontSize: 14, fontWeight: '800', marginTop: 3 },
  empty: { color: colors.textDim, textAlign: 'center', marginTop: 40 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
  footerCount: { color: colors.textDim, fontSize: 13 },
  waBtn: { backgroundColor: '#25D366', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  waText: { color: '#fff', fontWeight: '800' },
})
