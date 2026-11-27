import React from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Linking } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useCart } from '../cart'
import { colors } from '../theme'
import { useI18n } from '../i18n'
import { formatPrice, whatsappLink } from '../api'

export default function CartScreen({ navigation }: any) {
  const { items, updateQty, removeItem, total, clear } = useCart()
  const { t, locale } = useI18n()

  const msg = items.length
    ? `${locale === 'ar' ? 'مرحبًا، أريد طلب المنتجات التالية:' : 'Hello, I would like to order:'}\n` +
      items.map((i) => `• ${i.name} × ${i.quantity} — ${formatPrice(i.price * i.quantity)}`).join('\n') +
      `\n${locale === 'ar' ? 'الإجمالي' : 'Total'}: ${formatPrice(total)}\n— INFOGRA App`
    : ''

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('cart')} ({items.length})</Text>
        {items.length > 0 && <TouchableOpacity onPress={() => { clear(); navigation.goBack() }}><Text style={styles.clear}>{t('clear')}</Text></TouchableOpacity>}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={{ fontSize: 48 }}>🛒</Text>
          <Text style={styles.empty}>{t('emptyCart')}</Text>
          <TouchableOpacity style={styles.browse} onPress={() => navigation.navigate('StoreTab')}><Text style={styles.browseText}>{t('browseStore')}</Text></TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => i.productId}
            contentContainerStyle={{ padding: 12, paddingBottom: 140 }}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <View style={styles.thumb}>{item.image ? <Image source={{ uri: item.image }} style={styles.thumbImg} /> : <Text>📦</Text>}</View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.price}>{formatPrice(item.price)}</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(item.productId, item.quantity - 1)}><Text style={styles.qtyText}>−</Text></TouchableOpacity>
                    <Text style={styles.qty}>{item.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(item.productId, item.quantity + 1)}><Text style={styles.qtyText}>+</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => removeItem(item.productId)} style={{ marginStart: 12 }}><Text style={styles.remove}>{t('remove')}</Text></TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          />
          <View style={styles.footer}>
            <View style={styles.totalRow}><Text style={styles.totalLabel}>{t('total')}</Text><Text style={styles.totalVal}>{formatPrice(total)}</Text></View>
            <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(whatsappLink(msg))}>
              <Text style={styles.waText}>{t('checkout')}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  clear: { color: colors.danger, fontSize: 14, fontWeight: '700' },
  emptyWrap: { alignItems: 'center', marginTop: 100 },
  empty: { color: colors.textDim, marginTop: 12, fontSize: 16 },
  browse: { marginTop: 20, backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  browseText: { color: '#fff', fontWeight: '800' },
  row: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 10, marginBottom: 10 },
  thumb: { width: 64, height: 64, borderRadius: 10, backgroundColor: '#0d1530', alignItems: 'center', justifyContent: 'center', marginEnd: 12 },
  thumbImg: { width: '100%', height: '100%', borderRadius: 10 },
  name: { color: colors.text, fontSize: 13, fontWeight: '600' },
  price: { color: colors.primaryLight, fontSize: 15, fontWeight: '800', marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.cardAlt, alignItems: 'center', justifyContent: 'center' },
  qtyText: { color: colors.text, fontSize: 16, fontWeight: '800' },
  qty: { color: colors.text, fontSize: 14, fontWeight: '700', marginHorizontal: 12 },
  remove: { color: colors.danger, fontSize: 12, fontWeight: '700' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border, padding: 16 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { color: colors.textDim, fontSize: 15 },
  totalVal: { color: colors.text, fontSize: 18, fontWeight: '900' },
  waBtn: { backgroundColor: '#25D366', borderRadius: 14, alignItems: 'center', paddingVertical: 15 },
  waText: { color: '#fff', fontWeight: '800', fontSize: 16 },
})
