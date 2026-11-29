import React, { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { askAssistant, AssistantResponse, formatPrice, Product } from '../api'
import { colors, radius, spacing } from '../theme'
import { useI18n } from '../i18n'

interface Message {
  role: 'user' | 'assistant'
  text: string
  products?: Product[]
}

function extractProducts(data: AssistantResponse): Product[] {
  return data?.products || data?.results || data?.items || data?.recommendations || data?.matches || []
}

function extractText(data: AssistantResponse): string {
  return data?.reply || data?.message || data?.answer || data?.text || data?.response || ''
}

export default function AssistantScreen({ navigation }: any) {
  const { t, locale } = useI18n()
  const ar = locale === 'ar'
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const listRef = useRef<FlatList<Message>>(null)

  useEffect(() => {
    setMessages((current) => current.length === 0
      ? [{ role: 'assistant', text: ar ? 'أهلاً بك. اسألني عن جهاز أو مكوّن، وسأبحث في كتالوج INFOGRA.' : 'Welcome. Ask about a device or component and I’ll search the INFOGRA catalog.' }]
      : current)
  }, [ar])

  const send = async (preset?: string) => {
    const text = (preset || input).trim()
    if (!text || busy) return
    setInput('')
    setError(false)
    setMessages((current) => [...current, { role: 'user', text }])
    setBusy(true)
    try {
      const result = await askAssistant({ action: 'search_products', text, context: { locale } })
      const products = extractProducts(result)
      const reply = extractText(result) || (products.length
        ? (ar ? `وجدت ${products.length} منتجات قد تناسبك:` : `I found ${products.length} options that may fit:`)
        : (ar ? 'لم أجد نتائج مطابقة. جرّب اسماً أو موديلًا آخر.' : 'I could not find a close match. Try another product name or model.'))
      setMessages((current) => [...current, { role: 'assistant', text: reply, products: products.slice(0, 5) }])
    } catch (requestError) {
      console.error('Unable to get an assistant response.', requestError)
      setError(true)
      setMessages((current) => [...current, {
        role: 'assistant',
        text: ar ? 'تعذر الاتصال بالمساعد الآن. حاول مرة أخرى بعد قليل.' : 'The assistant could not connect right now. Please try again shortly.',
      }])
    } finally {
      setBusy(false)
    }
  }

  const quickPrompts = ar
    ? ['لاب توب للدراسة', 'موبايل بكاميرا قوية', 'تجميعة PC للألعاب']
    : ['Laptop for university', 'Phone with a great camera', 'Gaming PC build']

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, ar && styles.rtl]}>
        <View style={styles.avatar}><Feather name="cpu" size={19} color={colors.primaryLight} /></View>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, ar && styles.textRight]}>{t('assistantTitle')}</Text>
          <View style={[styles.onlineRow, ar && styles.rtl]}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>{ar ? 'متصل بكتالوج المتجر' : 'Connected to the store catalog'}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => setMessages([])} style={styles.newChatButton} accessibilityRole="button" accessibilityLabel={ar ? 'محادثة جديدة' : 'New conversation'}>
          <Feather name="edit-3" size={16} color={colors.textDim} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.chat} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(_, index) => String(index)}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={messages.length <= 1 ? (
            <View style={styles.welcomePanel}>
              <Text style={[styles.welcomeTitle, ar && styles.textRight]}>{ar ? 'كيف أقدر أساعدك؟' : 'What can I help you find?'}</Text>
              <Text style={[styles.welcomeText, ar && styles.textRight]}>{ar ? 'اكتب احتياجك بطريقتك — عربي أو English.' : 'Describe what you need in your own words.'}</Text>
              <View style={styles.promptList}>
                {quickPrompts.map((prompt) => (
                  <TouchableOpacity key={prompt} onPress={() => void send(prompt)} style={[styles.prompt, ar && styles.rtl]} accessibilityRole="button">
                    <Feather name="arrow-up-right" size={13} color={colors.primaryLight} />
                    <Text style={[styles.promptText, ar && styles.textRight]}>{prompt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}
          renderItem={({ item }) => {
            const user = item.role === 'user'
            return (
              <View style={[styles.messageRow, user && styles.userRow, ar && styles.rtl]}>
                {!user ? <View style={styles.messageAvatar}><Feather name="cpu" size={13} color={colors.primaryLight} /></View> : null}
                <View style={[styles.bubble, user ? styles.userBubble : styles.assistantBubble]}>
                  <Text style={[styles.bubbleText, user && styles.userText, ar && styles.textRight]}>{item.text}</Text>
                  {item.products?.map((product) => (
                    <TouchableOpacity
                      key={product.id || product.sku || product.name}
                      style={[styles.productResult, ar && styles.rtl]}
                      onPress={() => product.id && navigation.navigate('Product', { id: product.id })}
                      accessibilityRole="button"
                    >
                      {product.image || product.images?.[0] ? (
                        <Image source={{ uri: product.image || product.images?.[0] }} style={styles.productImage} resizeMode="contain" />
                      ) : (
                        <View style={styles.productImageFallback}><Feather name="cpu" size={16} color={colors.textMuted} /></View>
                      )}
                      <View style={styles.productCopy}>
                        <Text style={[styles.productName, ar && styles.textRight]} numberOfLines={2}>{product.name}</Text>
                        <Text style={[styles.productPrice, ar && styles.textRight]}>{formatPrice(product.price)}</Text>
                      </View>
                      <Feather name={ar ? 'chevron-left' : 'chevron-right'} size={15} color={colors.textMuted} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )
          }}
          ListFooterComponent={busy ? (
            <View style={[styles.typingRow, ar && styles.rtl]}>
              <View style={styles.messageAvatar}><Feather name="cpu" size={13} color={colors.primaryLight} /></View>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color={colors.primaryLight} />
                <Text style={styles.typingText}>{t('thinking')}</Text>
              </View>
            </View>
          ) : error ? (
            <View style={[styles.errorHint, ar && styles.rtl]}>
              <Feather name="alert-circle" size={13} color={colors.warning} />
              <Text style={styles.errorText}>{ar ? 'تحقق من اتصال الإنترنت ثم أعد المحاولة.' : 'Check your connection, then try again.'}</Text>
            </View>
          ) : null}
          showsVerticalScrollIndicator={false}
        />

        <View style={[styles.composer, ar && styles.rtl]}>
          <TextInput
            style={[styles.input, ar && styles.textRight]}
            placeholder={t('askMe')}
            placeholderTextColor={colors.textMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => void send()}
            multiline
            maxLength={1000}
            returnKeyType="send"
          />
          <TouchableOpacity
            style={[styles.sendButton, (!input.trim() || busy) && styles.sendDisabled]}
            onPress={() => void send()}
            disabled={!input.trim() || busy}
            accessibilityRole="button"
            accessibilityLabel={t('send')}
          >
            <Feather name={ar ? 'arrow-up' : 'arrow-up'} size={17} color={colors.white} />
          </TouchableOpacity>
        </View>
        <Text style={styles.disclaimer}>{ar ? 'قد تحتاج معلومات التوفر والأسعار إلى تأكيد.' : 'Availability and pricing may need confirmation.'}</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: spacing.lg, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.border },
  avatar: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.14)', borderWidth: 1, borderColor: 'rgba(118,168,255,0.2)' },
  headerCopy: { flex: 1 },
  title: { color: colors.text, fontSize: 14, fontWeight: '900' },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  onlineDot: { width: 6, height: 6, borderRadius: radius.pill, backgroundColor: colors.success },
  onlineText: { color: colors.textMuted, fontSize: 9, fontWeight: '600' },
  newChatButton: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  chat: { flex: 1 },
  messageList: { padding: spacing.lg, paddingBottom: 15, flexGrow: 1 },
  welcomePanel: { padding: 16, marginBottom: 18, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  welcomeTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  welcomeText: { color: colors.textMuted, fontSize: 11, lineHeight: 17, marginTop: 6 },
  promptList: { gap: 7, marginTop: 14 },
  prompt: { minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  promptText: { flex: 1, color: colors.textDim, fontSize: 11, fontWeight: '700' },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 7, marginBottom: 13 },
  userRow: { justifyContent: 'flex-end' },
  messageAvatar: { width: 25, height: 25, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.14)', marginBottom: 2 },
  bubble: { maxWidth: '86%', borderRadius: 17, padding: 12 },
  assistantBubble: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomStartRadius: 5 },
  userBubble: { backgroundColor: colors.primary, borderBottomEndRadius: 5 },
  bubbleText: { color: colors.text, fontSize: 12, lineHeight: 19 },
  userText: { color: colors.white },
  productResult: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 9, padding: 8, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  productImage: { width: 43, height: 43, borderRadius: 9, backgroundColor: colors.card },
  productImageFallback: { width: 43, height: 43, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  productCopy: { flex: 1 },
  productName: { color: colors.text, fontSize: 10, lineHeight: 14, fontWeight: '700' },
  productPrice: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', marginTop: 4 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 11, borderRadius: 13, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  typingText: { color: colors.textMuted, fontSize: 10 },
  errorHint: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  errorText: { color: colors.warning, fontSize: 10 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, marginHorizontal: spacing.lg, padding: 8, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  input: { flex: 1, minHeight: 38, maxHeight: 100, color: colors.text, fontSize: 12, lineHeight: 18, paddingHorizontal: 8, paddingVertical: 9, textAlignVertical: 'center' },
  sendButton: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  sendDisabled: { opacity: 0.4 },
  disclaimer: { color: colors.textMuted, fontSize: 9, textAlign: 'center', marginTop: 7, marginBottom: 6 },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
