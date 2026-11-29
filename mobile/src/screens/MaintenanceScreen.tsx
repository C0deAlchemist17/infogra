import React, { useEffect, useMemo, useState } from 'react'
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { AppButton, Eyebrow, FormField } from '../components/Primitives'
import { submitContactMessage, whatsappLink } from '../api'
import { useI18n } from '../i18n'
import { colors, radius, spacing } from '../theme'

type DeviceType = 'laptop' | 'mobile' | 'pc'
type FormMode = 'request' | 'followUp'

interface MaintenanceTicket {
  reference: string
  deviceType: DeviceType
  model: string
  name: string
  email: string
  phone: string
  issue: string
  createdAt: string
  lastFollowUpAt?: string
}

const STORAGE_KEY = '@infogra_maintenance_requests_v1'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEVICES: { key: DeviceType; icon: 'cpu' | 'smartphone' | 'monitor' }[] = [
  { key: 'laptop', icon: 'cpu' },
  { key: 'mobile', icon: 'smartphone' },
  { key: 'pc', icon: 'monitor' },
]

const deviceLabel = (device: DeviceType, t: (key: any) => string) => {
  if (device === 'laptop') return t('laptop')
  if (device === 'mobile') return t('mobile')
  return t('pc')
}

function createReference() {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, '')
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `IG-${date}-${suffix}`
}

export default function MaintenanceScreen({ route }: any) {
  const { t, locale } = useI18n()
  const { width } = useWindowDimensions()
  const ar = locale === 'ar'
  const compact = width < 400
  const [mode, setMode] = useState<FormMode>('request')
  const [device, setDevice] = useState<DeviceType>('laptop')
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([])
  const [fields, setFields] = useState({
    name: '',
    email: '',
    phone: '',
    model: '',
    issue: '',
    reference: '',
    followUpMessage: '',
  })
  const [loadingTickets, setLoadingTickets] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState<{ type: FormMode; reference: string } | null>(null)
  const [storageWarning, setStorageWarning] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return
        const parsed = JSON.parse(raw) as unknown
        if (!Array.isArray(parsed)) throw new Error('Saved maintenance requests are not a list.')
        setTickets(parsed as MaintenanceTicket[])
      })
      .catch((storageError) => {
        console.error('Unable to load saved maintenance requests.', storageError)
        setStorageWarning(true)
      })
      .finally(() => setLoadingTickets(false))
  }, [])

  useEffect(() => {
    const initialDevice = route.params?.deviceType as DeviceType | undefined
    const initialModel = route.params?.deviceModel as string | undefined
    if (initialDevice && DEVICES.some((option) => option.key === initialDevice)) setDevice(initialDevice)
    if (initialModel) setFields((current) => ({ ...current, model: initialModel }))
  }, [route.params?.deviceModel, route.params?.deviceType])

  const saveTickets = async (nextTickets: MaintenanceTicket[]) => {
    setTickets(nextTickets)
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextTickets))
    } catch (storageError) {
      console.error('Unable to save maintenance request history.', storageError)
      setStorageWarning(true)
    }
  }

  const requestTitle = useMemo(() => {
    if (device === 'laptop') return t('requestTypeLaptop')
    if (device === 'mobile') return t('requestTypeMobile')
    return t('requestTypePc')
  }, [device, t])

  const updateField = (key: keyof typeof fields, value: string) => {
    setFields((current) => ({ ...current, [key]: value }))
    setError('')
    setSuccess(null)
  }

  const openWhatsApp = async () => {
    const message = mode === 'request'
      ? `${requestTitle}\n${t('fullName')}: ${fields.name}\n${t('email')}: ${fields.email}\n${t('deviceModel')}: ${fields.model}\n${t('issueDetails')}: ${fields.issue}`
      : `${t('followUp')} — ${fields.reference}\n${t('email')}: ${fields.email}\n${fields.followUpMessage}`
    try {
      await Linking.openURL(whatsappLink(message))
    } catch (linkError) {
      console.error('Unable to open WhatsApp for maintenance support.', linkError)
      setError(t('deliveryError'))
    }
  }

  const submitRequest = async () => {
    setError('')
    setSuccess(null)
    if (!fields.name.trim() || !fields.email.trim() || !fields.model.trim() || !fields.issue.trim()) {
      setError(t('requiredFields'))
      return
    }
    if (!EMAIL_PATTERN.test(fields.email.trim())) {
      setError(t('invalidEmail'))
      return
    }

    const reference = createReference()
    const ticket: MaintenanceTicket = {
      reference,
      deviceType: device,
      model: fields.model.trim(),
      name: fields.name.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      issue: fields.issue.trim(),
      createdAt: new Date().toISOString(),
    }

    setSubmitting(true)
    try {
      await submitContactMessage({
        name: ticket.name,
        email: ticket.email,
        phone: ticket.phone,
        subject: `${requestTitle} — ${reference}`,
        message: [
          'Device maintenance request from the INFOGRA mobile app',
          `Reference: ${reference}`,
          `Device type: ${deviceLabel(device, t)}`,
          `Device brand/model: ${ticket.model}`,
          `Phone: ${ticket.phone || 'Not provided'}`,
          '',
          'Issue details:',
          ticket.issue,
        ].join('\n'),
      })
      await saveTickets([ticket, ...tickets].slice(0, 20))
      setSuccess({ type: 'request', reference })
      setFields((current) => ({ ...current, issue: '' }))
    } catch (submitError) {
      console.error('Unable to send a maintenance request.', submitError)
      setError(submitError instanceof Error && submitError.message ? submitError.message : t('deliveryError'))
    } finally {
      setSubmitting(false)
    }
  }

  const submitFollowUp = async () => {
    setError('')
    setSuccess(null)
    if (!fields.name.trim() || !fields.email.trim() || !fields.reference.trim()) {
      setError(t('requiredFields'))
      return
    }
    if (!EMAIL_PATTERN.test(fields.email.trim())) {
      setError(t('invalidEmail'))
      return
    }

    const reference = fields.reference.trim().toUpperCase()
    setSubmitting(true)
    try {
      await submitContactMessage({
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        subject: `${t('followUp')} — ${reference}`,
        message: [
          'Maintenance request follow-up from the INFOGRA mobile app',
          `Reference: ${reference}`,
          `Device model: ${tickets.find((ticket) => ticket.reference === reference)?.model || 'Not saved on this device'}`,
          '',
          fields.followUpMessage.trim() || 'Please provide an update on this maintenance request.',
        ].join('\n'),
      })
      const nextTickets = tickets.map((ticket) => ticket.reference === reference
        ? { ...ticket, lastFollowUpAt: new Date().toISOString() }
        : ticket)
      await saveTickets(nextTickets)
      setSuccess({ type: 'followUp', reference })
      setFields((current) => ({ ...current, followUpMessage: '' }))
    } catch (submitError) {
      console.error('Unable to send a maintenance follow-up.', submitError)
      setError(submitError instanceof Error && submitError.message ? submitError.message : t('deliveryError'))
    } finally {
      setSubmitting(false)
    }
  }

  const selectSavedTicket = (ticket: MaintenanceTicket) => {
    setMode('followUp')
    setError('')
    setSuccess(null)
    setFields((current) => ({
      ...current,
      name: ticket.name,
      email: ticket.email,
      phone: ticket.phone,
      reference: ticket.reference,
    }))
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroIcon}><Feather name="tool" size={20} color={colors.primaryLight} /></View>
          <Eyebrow>{t('maintenanceEyebrow')}</Eyebrow>
          <Text style={[styles.title, ar && styles.textRight]}>{t('maintenanceTitle')}</Text>
          <Text style={[styles.subtitle, ar && styles.textRight]}>{t('maintenanceDescription')}</Text>
          <View style={[styles.trustLine, ar && styles.rtl]}>
            <Feather name="shield" size={14} color={colors.success} />
            <Text style={styles.trustText}>{ar ? 'تواصل واضح ومتابعة برقم مرجعي' : 'Clear communication with a request reference'}</Text>
          </View>
        </View>

        <View style={[styles.modeSwitch, ar && styles.rtl]}>
          {(['request', 'followUp'] as const).map((nextMode) => (
            <TouchableOpacity
              key={nextMode}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === nextMode }}
              onPress={() => { setMode(nextMode); setError(''); setSuccess(null) }}
              style={[styles.modeButton, mode === nextMode && styles.modeButtonActive]}
            >
              <Feather name={nextMode === 'request' ? 'plus-circle' : 'activity'} size={15} color={mode === nextMode ? colors.white : colors.textMuted} />
              <Text style={[styles.modeText, mode === nextMode && styles.modeTextActive]}>{t(nextMode === 'request' ? 'newRequest' : 'followUp')}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {mode === 'request' ? (
          <View style={styles.formCard}>
            <View style={[styles.cardHeading, ar && styles.rtl]}>
              <View style={styles.stepBadge}><Text style={styles.stepText}>01</Text></View>
              <View style={styles.cardHeadingCopy}>
                <Text style={[styles.cardTitle, ar && styles.textRight]}>{t('chooseDevice')}</Text>
                <Text style={[styles.cardSubtitle, ar && styles.textRight]}>{ar ? 'اختر نوع الجهاز لنوجّه طلبك للفريق المناسب' : 'Choose a device so we can route your request to the right team.'}</Text>
              </View>
            </View>

            <View style={[styles.deviceGrid, ar && styles.rtl]}>
              {DEVICES.map((option) => {
                const selected = device === option.key
                return (
                  <TouchableOpacity
                    key={option.key}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => { setDevice(option.key); setSuccess(null) }}
                    style={[styles.deviceOption, selected && styles.deviceOptionSelected]}
                  >
                    <View style={[styles.deviceIcon, selected && styles.deviceIconSelected]}>
                      <Feather name={option.icon} size={19} color={selected ? colors.primaryLight : colors.textMuted} />
                    </View>
                    <Text style={[styles.deviceLabel, selected && styles.deviceLabelSelected]}>{deviceLabel(option.key, t)}</Text>
                    {selected ? <Feather name="check-circle" size={15} color={colors.primaryLight} /> : null}
                  </TouchableOpacity>
                )
              })}
            </View>

            <View style={styles.fields}>
              <FormField
                label={t('fullName')}
                icon="user"
                placeholder={t('namePlaceholder')}
                value={fields.name}
                onChangeText={(value) => updateField('name', value)}
                autoComplete="name"
                textContentType="name"
                autoCapitalize="words"
                returnKeyType="next"
                textAlign={ar ? 'right' : 'left'}
              />
              <View style={[styles.fieldPair, compact && styles.fieldPairCompact]}>
                <FormField
                  label={t('email')}
                  icon="mail"
                  placeholder={t('emailPlaceholder')}
                  value={fields.email}
                  onChangeText={(value) => updateField('email', value)}
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  autoCapitalize="none"
                  textAlign="left"
                  wrapperStyle={[styles.pairedField, compact && styles.pairedFieldCompact]}
                />
                <FormField
                  label={t('phone')}
                  icon="phone"
                  placeholder={t('phonePlaceholder')}
                  value={fields.phone}
                  onChangeText={(value) => updateField('phone', value)}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  textAlign="left"
                  wrapperStyle={[styles.pairedField, compact && styles.pairedFieldCompact]}
                />
              </View>
              <FormField
                label={t('deviceModel')}
                icon="tag"
                placeholder={t('modelPlaceholder')}
                value={fields.model}
                onChangeText={(value) => updateField('model', value)}
                autoCapitalize="words"
                returnKeyType="next"
                textAlign={ar ? 'right' : 'left'}
              />
              <FormField
                label={t('issueDetails')}
                icon="message-square"
                placeholder={t('issuePlaceholder')}
                value={fields.issue}
                onChangeText={(value) => updateField('issue', value)}
                multiline
                maxLength={3000}
                textAlign={ar ? 'right' : 'left'}
              />
            </View>

            <Text style={[styles.responseNote, ar && styles.textRight]}>{t('supportResponseNote')}</Text>
            <AppButton
              title={t('sendRequest')}
              onPress={() => void submitRequest()}
              icon="arrow-up-right"
              loading={submitting}
              disabled={submitting}
              style={styles.submitButton}
            />
          </View>
        ) : (
          <View style={styles.formCard}>
            <View style={[styles.cardHeading, ar && styles.rtl]}>
              <View style={styles.stepBadge}><Text style={styles.stepText}>02</Text></View>
              <View style={styles.cardHeadingCopy}>
                <Text style={[styles.cardTitle, ar && styles.textRight]}>{t('followUp')}</Text>
                <Text style={[styles.cardSubtitle, ar && styles.textRight]}>{t('followUpDescription')}</Text>
              </View>
            </View>
            <View style={styles.fields}>
              <FormField
                label={t('requestReference')}
                icon="hash"
                placeholder={t('referencePlaceholder')}
                value={fields.reference}
                onChangeText={(value) => updateField('reference', value.toUpperCase())}
                autoCapitalize="characters"
                textAlign="left"
              />
              <FormField
                label={t('fullName')}
                icon="user"
                placeholder={t('namePlaceholder')}
                value={fields.name}
                onChangeText={(value) => updateField('name', value)}
                autoComplete="name"
                textContentType="name"
                autoCapitalize="words"
                textAlign={ar ? 'right' : 'left'}
              />
              <View style={[styles.fieldPair, compact && styles.fieldPairCompact]}>
                <FormField
                  label={t('email')}
                  icon="mail"
                  placeholder={t('emailPlaceholder')}
                  value={fields.email}
                  onChangeText={(value) => updateField('email', value)}
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  autoCapitalize="none"
                  textAlign="left"
                  wrapperStyle={[styles.pairedField, compact && styles.pairedFieldCompact]}
                />
                <FormField
                  label={t('phone')}
                  icon="phone"
                  placeholder={t('phonePlaceholder')}
                  value={fields.phone}
                  onChangeText={(value) => updateField('phone', value)}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  textAlign="left"
                  wrapperStyle={[styles.pairedField, compact && styles.pairedFieldCompact]}
                />
              </View>
              <FormField
                label={t('followUpMessage')}
                icon="message-square"
                placeholder={t('followUpPlaceholder')}
                value={fields.followUpMessage}
                onChangeText={(value) => updateField('followUpMessage', value)}
                multiline
                maxLength={1500}
                textAlign={ar ? 'right' : 'left'}
              />
            </View>
            <Text style={[styles.responseNote, ar && styles.textRight]}>{t('supportResponseNote')}</Text>
            <AppButton
              title={t('sendFollowUp')}
              onPress={() => void submitFollowUp()}
              icon="send"
              loading={submitting}
              disabled={submitting}
              style={styles.submitButton}
            />
          </View>
        )}

        {error ? (
          <View style={[styles.errorCard, ar && styles.rtl]} accessibilityRole="alert">
            <Feather name="alert-circle" size={18} color={colors.danger} />
            <Text style={[styles.errorText, ar && styles.textRight]}>{error}</Text>
            <AppButton title={t('whatsappFallback')} onPress={() => void openWhatsApp()} icon="message-circle" variant="secondary" style={styles.whatsAppButton} />
          </View>
        ) : null}

        {success ? (
          <View style={styles.successCard} accessibilityRole="alert">
            <View style={styles.successIcon}><Feather name="check" size={20} color={colors.success} /></View>
            <Text style={[styles.successTitle, ar && styles.textRight]}>{t(success.type === 'request' ? 'requestSuccess' : 'followUpSuccess')}</Text>
            <Text style={[styles.referenceLabel, ar && styles.textRight]}>{t('referenceLabel')}</Text>
            <Text selectable style={styles.referenceCode}>{success.reference}</Text>
            <Text style={[styles.successDescription, ar && styles.textRight]}>
              {success.type === 'request' ? t('referenceSaved') : t('followUpSent')}
            </Text>
          </View>
        ) : null}

        {storageWarning ? (
          <View style={[styles.storageNotice, ar && styles.rtl]}>
            <Feather name="info" size={14} color={colors.warning} />
            <Text style={[styles.storageNoticeText, ar && styles.textRight]}>{t('storageError')}</Text>
          </View>
        ) : null}

        <View style={styles.savedSection}>
          <View style={[styles.savedHeading, ar && styles.rtl]}>
            <Text style={[styles.savedTitle, ar && styles.textRight]}>{t('savedRequests')}</Text>
            <Text style={styles.savedCount}>{tickets.length}</Text>
          </View>
          {loadingTickets ? (
            <View style={styles.loadingTickets}><Text style={styles.loadingText}>{t('loading')}</Text></View>
          ) : tickets.length === 0 ? (
            <View style={styles.emptyTickets}>
              <Feather name="inbox" size={19} color={colors.textMuted} />
              <Text style={styles.emptyText}>{t('noSavedRequests')}</Text>
            </View>
          ) : tickets.slice(0, 10).map((ticket) => (
            <View key={ticket.reference} style={styles.ticketCard}>
              <View style={[styles.ticketTop, ar && styles.rtl]}>
                <View style={styles.ticketDeviceIcon}>
                  <Feather
                    name={ticket.deviceType === 'laptop' ? 'cpu' : ticket.deviceType === 'mobile' ? 'smartphone' : 'monitor'}
                    size={17}
                    color={colors.primaryLight}
                  />
                </View>
                <View style={styles.ticketInfo}>
                  <Text style={[styles.ticketModel, ar && styles.textRight]} numberOfLines={1}>{ticket.model}</Text>
                  <Text style={[styles.ticketMeta, ar && styles.textRight]}>{deviceLabel(ticket.deviceType, t)} · {new Date(ticket.createdAt).toLocaleDateString(ar ? 'ar-EG' : 'en-US')}</Text>
                </View>
                <Feather name="check-circle" size={17} color={colors.success} />
              </View>
              <View style={[styles.ticketBottom, ar && styles.rtl]}>
                <View>
                  <Text style={styles.ticketReferenceLabel}>{t('referenceLabel')}</Text>
                  <Text selectable style={styles.ticketReference}>{ticket.reference}</Text>
                </View>
                <TouchableOpacity onPress={() => selectSavedTicket(ticket)} style={styles.followTicketButton} accessibilityRole="button">
                  <Text style={styles.followTicketText}>{t('useRequest')}</Text>
                  <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={13} color={colors.primaryLight} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={[styles.contactLink, ar && styles.rtl]} onPress={() => void openWhatsApp()} accessibilityRole="button">
          <Feather name="message-circle" size={16} color={colors.success} />
          <Text style={styles.contactLinkText}>{t('contactFallback')} · {t('contactSupport')}</Text>
          <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={14} color={colors.textMuted} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 34 },
  hero: { position: 'relative', overflow: 'hidden', padding: 21, paddingTop: 23, borderRadius: radius.xl, backgroundColor: '#112744', borderWidth: 1, borderColor: 'rgba(118,168,255,0.2)', marginBottom: spacing.lg },
  heroIcon: { position: 'absolute', top: 20, end: 19, width: 43, height: 43, borderRadius: 15, backgroundColor: 'rgba(52,120,246,0.16)', alignItems: 'center', justifyContent: 'center' },
  title: { maxWidth: '90%', color: colors.text, fontSize: 27, lineHeight: 34, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { color: '#B9C9DE', fontSize: 12, lineHeight: 19, marginTop: 8 },
  trustLine: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 18 },
  trustText: { color: '#BACBE1', fontSize: 10, fontWeight: '700' },
  modeSwitch: { flexDirection: 'row', gap: 7, padding: 5, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.lg },
  modeButton: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 7, borderRadius: 10 },
  modeButtonActive: { backgroundColor: colors.primary },
  modeText: { color: colors.textMuted, fontSize: 11, fontWeight: '800' },
  modeTextActive: { color: colors.white },
  formCard: { padding: 16, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.lg },
  cardHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginBottom: 18 },
  stepBadge: { width: 32, height: 32, borderRadius: 11, backgroundColor: 'rgba(52,120,246,0.14)', alignItems: 'center', justifyContent: 'center' },
  stepText: { color: colors.primaryLight, fontSize: 10, fontWeight: '900' },
  cardHeadingCopy: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  cardSubtitle: { color: colors.textMuted, fontSize: 11, lineHeight: 17, marginTop: 4 },
  deviceGrid: { flexDirection: 'row', gap: 8, marginBottom: 19 },
  deviceOption: { flex: 1, minHeight: 74, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 4, paddingVertical: 9 },
  deviceOptionSelected: { backgroundColor: 'rgba(52,120,246,0.12)', borderColor: colors.primary },
  deviceIcon: { width: 31, height: 31, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardAlt },
  deviceIconSelected: { backgroundColor: 'rgba(52,120,246,0.18)' },
  deviceLabel: { color: colors.textDim, fontSize: 10, fontWeight: '700', textAlign: 'center' },
  deviceLabelSelected: { color: colors.text },
  fields: { gap: 14 },
  fieldPair: { flexDirection: 'row', gap: 9 },
  fieldPairCompact: { flexDirection: 'column' },
  pairedField: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  pairedFieldCompact: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', width: '100%' },
  responseNote: { color: colors.textMuted, fontSize: 10, lineHeight: 16, marginTop: 15 },
  submitButton: { marginTop: 15 },
  errorCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: 13, borderRadius: radius.md, borderWidth: 1, borderColor: 'rgba(242,117,126,0.24)', backgroundColor: 'rgba(242,117,126,0.08)', marginBottom: spacing.md },
  errorText: { flex: 1, minWidth: 180, color: '#FFC0C4', fontSize: 11, lineHeight: 17 },
  whatsAppButton: { width: '100%', marginTop: 4 },
  successCard: { alignItems: 'center', padding: 20, borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(54,201,148,0.25)', backgroundColor: 'rgba(54,201,148,0.07)', marginBottom: spacing.lg },
  successIcon: { width: 42, height: 42, borderRadius: radius.pill, backgroundColor: 'rgba(54,201,148,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  successTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  referenceLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', marginTop: 15 },
  referenceCode: { color: colors.success, fontSize: 21, fontWeight: '900', letterSpacing: 1.2, marginTop: 5 },
  successDescription: { color: colors.textDim, fontSize: 10, lineHeight: 16, textAlign: 'center', marginTop: 9 },
  storageNotice: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, backgroundColor: 'rgba(244,188,98,0.08)', borderRadius: radius.md, marginBottom: spacing.lg },
  storageNoticeText: { flex: 1, color: colors.warning, fontSize: 10, lineHeight: 15 },
  savedSection: { marginTop: 2 },
  savedHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  savedTitle: { color: colors.text, fontSize: 15, fontWeight: '900', flex: 1 },
  savedCount: { color: colors.primaryLight, fontSize: 11, fontWeight: '800', backgroundColor: 'rgba(52,120,246,0.14)', overflow: 'hidden', borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 4 },
  loadingTickets: { paddingVertical: 16, alignItems: 'center' },
  loadingText: { color: colors.textMuted, fontSize: 11 },
  emptyTickets: { minHeight: 91, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  emptyText: { color: colors.textMuted, fontSize: 11 },
  ticketCard: { padding: 13, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, marginBottom: 9 },
  ticketTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ticketDeviceIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(52,120,246,0.12)', alignItems: 'center', justifyContent: 'center' },
  ticketInfo: { flex: 1 },
  ticketModel: { color: colors.text, fontSize: 12, fontWeight: '800' },
  ticketMeta: { color: colors.textMuted, fontSize: 10, marginTop: 4 },
  ticketBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  ticketReferenceLabel: { color: colors.textMuted, fontSize: 9, fontWeight: '700' },
  ticketReference: { color: colors.primaryLight, fontSize: 11, fontWeight: '900', letterSpacing: 0.6, marginTop: 3 },
  followTicketButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 7, paddingHorizontal: 9, backgroundColor: 'rgba(52,120,246,0.1)', borderRadius: radius.sm },
  followTicketText: { color: colors.primaryLight, fontSize: 9, fontWeight: '800' },
  contactLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 11, paddingVertical: 13 },
  contactLinkText: { color: colors.textDim, fontSize: 10, fontWeight: '700' },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
