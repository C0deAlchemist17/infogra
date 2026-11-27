import React, { useRef, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { askAssistant, formatPrice } from '../api'
import { colors } from '../theme'
import { useI18n } from '../i18n'

interface Msg { role: 'user' | 'bot'; text: string; products?: any[] }

function extractProducts(data: any): any[] {
  return data?.products || data?.results || data?.items || data?.recommendations || data?.matches || []
}
function extractText(data: any): string {
  return data?.reply || data?.message || data?.answer || data?.text || data?.response || ''
}

export default function AssistantScreen({ navigation }: any) {
  const { t, locale } = useI18n()
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'bot', text: locale === 'ar' ? 'أهلاً! اسألني عن أي منتج — أقدر أبحث في الكتالوج كله بالعربي أو English.' : 'Hi! Ask me about any product — I can search the whole catalog in Arabic or English.' }])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const listRef = useRef<FlatList>(null)

  const send = async () => {
    const text = input.trim()
    if (!text || busy) return
    setInput('')
    setMsgs((m) => [...m, { role: 'user', text }])
    setBusy(true)
    try {
      const data = await askAssistant({ action: 'search_products', text, context: { locale } })
      const prods = extractProducts(data)
      const reply = extractText(data) || (prods.length ? (locale === 'ar' ? `لقيت ${prods.length} منتج:` : `Found ${prods.length} products:`) : (locale === 'ar' ? 'مفيش نتايج مطابقة.' : 'No matching results.'))
      setMsgs((m) => [...m, { role: 'bot', text: reply, products: prods.slice(0, 6) }])
    } catch {
      setMsgs((m) => [...m, { role: 'bot', text: locale === 'ar' ? 'حصلت مشكلة في الاتصال — جرب تاني.' : 'Connection issue — please try again.' }])
    } finally { setBusy(false) }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}><Text style={styles.title}>{t('assistantTitle')}</Text></View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={msgs}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ padding: 12, paddingBottom: 20 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.botBubble]}>
              <Text style={[styles.bubbleText, item.role === 'user' && { color: '#fff' }]}>{item.text}</Text>
              {item.products?.map((p: any) => (
                <TouchableOpacity key={p.id || p.sku} style={styles.prodRow} onPress={() => p.id && navigation.navigate('Product', { id: p.id })}>
                  {p.image || p.images?.[0] ? <Image source={{ uri: p.image || p.images[0] }} style={styles.prodImg} /> : null}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.prodName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.prodPrice}>{formatPrice(p.price)}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
          ListFooterComponent={busy ? <ActivityIndicator color={colors.primaryLight} style={{ margin: 10 }} /> : null}
        />
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={t('askMe')}
            placeholderTextColor={colors.textDim}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={send}
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={send} disabled={busy}>
            <Text style={styles.sendText}>{t('send')}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  bubble: { maxWidth: '85%', borderRadius: 16, padding: 12, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  botBubble: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  bubbleText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  prodRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10, backgroundColor: colors.cardAlt, borderRadius: 10, padding: 8 },
  prodImg: { width: 40, height: 40, borderRadius: 8 },
  prodName: { color: colors.text, fontSize: 12, fontWeight: '600' },
  prodPrice: { color: colors.primaryLight, fontSize: 12, fontWeight: '800', marginTop: 2 },
  inputRow: { flexDirection: 'row', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, paddingHorizontal: 14, paddingVertical: 10, maxHeight: 100 },
  sendBtn: { backgroundColor: colors.primary, borderRadius: 14, paddingHorizontal: 18, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '800' },
})
