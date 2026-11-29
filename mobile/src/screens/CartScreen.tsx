import React from 'react'
import { Alert, View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Linking } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { useCart } from '../cart'
import { colors, radius, spacing } from '../theme'
import { useI18n } from '../i18n'
import { formatPrice, whatsappLink } from '../api'
import { Eyebrow } from '../components/Primitives'

export default function CartScreen({ navigation }: any) {
  const { items, updateQty, removeItem, total, clear } = useCart()
  const { t, locale } = useI18n()
  const ar = locale === 'ar'

  const message = items.length
    ? `${ar ? 'مرحبًا، أريد طلب المنتجات التالية:' : 'Hello, I would like to order:'}\n` +
      items.map((item) => `• ${item.name} × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`).join('\n') +
      `\n${t('total')}: ${formatPrice(total)}\n— INFOGRA App`
    : ''

  const checkout = async () => {
    try {
      await Linking.openURL(whatsappLink(message))
    } catch (error) {
      console.error('Unable to open WhatsApp for the cart order.', error)
      Alert.alert(
        ar ? 'تعذر فتح واتساب' : 'Could not open WhatsApp',
        ar ? 'حاول مرة أخرى أو أعد المحاولة لاحقًا.' : 'Please try again or retry later.',
      )
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, ar && styles.rtl]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
        >
          <Feather name={ar ? 'arrow-right' : 'arrow-left'} size={17} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Eyebrow>{ar ? 'تسوق بذكاء' : 'YOUR SELECTION'}</Eyebrow>
          <Text style={[styles.title, ar && styles.textRight]}>{t('cart')}</Text>
          <Text style={[styles.subtitle, ar && styles.textRight]}>{items.length} {t('cartItems')}</Text>
        </View>
        {items.length > 0 ? (
          <TouchableOpacity onPress={clear} style={styles.clearButton} accessibilityRole="button">
            <Feather name="trash-2" size={15} color={colors.danger} />
            <Text style={styles.clearText}>{t('clear')}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}><Feather name="shopping-bag" size={29} color={colors.primaryLight} /></View>
          <Text style={styles.emptyTitle}>{t('emptyCart')}</Text>
          <Text style={styles.emptySub}>{ar ? 'اكتشف أجهزة ومكونات مختارة من متجر INFOGRA.' : 'Explore carefully selected devices and components from INFOGRA.'}</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => navigation.navigate('StoreTab')} accessibilityRole="button">
            <Text style={styles.browseText}>{t('browseStore')}</Text>
            <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={16} color={colors.white} />
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.productId}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={[styles.itemCard, ar && styles.rtl]}>
                <View style={styles.thumbnail}>
                  {item.image ? <Image source={{ uri: item.image }} style={styles.thumbnailImage} resizeMode="contain" /> : <Feather name="cpu" size={20} color={colors.textMuted} />}
                </View>
                <View style={styles.itemDetails}>
                  <Text style={[styles.name, ar && styles.textRight]} numberOfLines={2}>{item.name}</Text>
                  {item.sku ? <Text style={[styles.sku, ar && styles.textRight]}>{item.sku}</Text> : null}
                  <Text style={[styles.price, ar && styles.textRight]}>{formatPrice(item.price)}</Text>
                  <View style={[styles.quantityRow, ar && styles.rtl]}>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => updateQty(item.productId, item.quantity - 1)}
                      accessibilityRole="button"
                      accessibilityLabel={t('remove')}
                    >
                      <Feather name="minus" size={14} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.quantity}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => updateQty(item.productId, item.quantity + 1)}
                      accessibilityRole="button"
                      accessibilityLabel={t('qty')}
                    >
                      <Feather name="plus" size={14} color={colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeItem(item.productId)} style={styles.removeButton} accessibilityRole="button">
                      <Feather name="x" size={13} color={colors.danger} />
                      <Text style={styles.removeText}>{t('remove')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          />
          <View style={styles.footer}>
            <View style={[styles.totalRow, ar && styles.rtl]}>
              <View>
                <Text style={[styles.totalLabel, ar && styles.textRight]}>{t('total')}</Text>
                <Text style={[styles.taxNote, ar && styles.textRight]}>{ar ? 'السعر النهائي يظهر عند تأكيد الطلب' : 'Final total confirmed when your order is placed'}</Text>
              </View>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
            <TouchableOpacity
              style={[styles.checkoutButton, ar && styles.rtl]}
              onPress={() => void checkout()}
              accessibilityRole="button"
            >
              <Feather name="message-circle" size={17} color={colors.white} />
              <Text style={styles.checkoutText}>{t('checkout')}</Text>
              <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md },
  backButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  title: { color: colors.text, fontSize: 26, lineHeight: 31, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  clearButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: 'rgba(242,117,126,0.08)' },
  clearText: { color: colors.danger, fontSize: 10, fontWeight: '800' },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36, paddingBottom: 50 },
  emptyIcon: { width: 72, height: 72, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.12)', borderWidth: 1, borderColor: 'rgba(118,168,255,0.18)' },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 18 },
  emptySub: { color: colors.textMuted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  browseButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 20, marginTop: 21 },
  browseText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 20 },
  itemCard: { flexDirection: 'row', gap: 12, padding: 11, marginBottom: 10, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  thumbnail: { width: 83, height: 92, borderRadius: radius.md, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbnailImage: { width: '100%', height: '100%' },
  itemDetails: { flex: 1, minWidth: 0 },
  name: { color: colors.text, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  sku: { color: colors.textMuted, fontSize: 9, marginTop: 4 },
  price: { color: colors.primaryLight, fontSize: 13, fontWeight: '900', marginTop: 7 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  quantityButton: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border },
  quantity: { color: colors.text, fontSize: 12, fontWeight: '800', minWidth: 27, textAlign: 'center' },
  removeButton: { flexDirection: 'row', alignItems: 'center', gap: 3, marginStart: 10, paddingVertical: 5, paddingHorizontal: 7 },
  removeText: { color: colors.danger, fontSize: 9, fontWeight: '700' },
  footer: { paddingHorizontal: spacing.lg, paddingTop: 14, paddingBottom: 12, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  totalLabel: { color: colors.text, fontSize: 13, fontWeight: '800' },
  taxNote: { color: colors.textMuted, fontSize: 9, marginTop: 3 },
  totalValue: { color: colors.text, fontSize: 18, fontWeight: '900' },
  checkoutButton: { minHeight: 49, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, backgroundColor: '#168A69', borderRadius: radius.md },
  checkoutText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
