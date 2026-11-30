import React, { useEffect, useState } from 'react'
import { Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Feather } from '@expo/vector-icons'
import { useI18n } from '../i18n'
import { colors, radius, spacing } from '../theme'
import type { AppUpdateInfo } from '../appUpdate'

function dismissKey(version?: string) {
  return `infogra-update-dismissed-${version || 'latest'}`
}

const STEPS_EN = [
  'Tap "Download Update" below to get the new APK.',
  'Open the downloaded file from your notifications.',
  'Allow "install from unknown sources" if asked.',
  'Tap Install, then reopen INFOGRA.',
]
const STEPS_AR = [
  'اضغط "حمّل التحديث" بالأسفل لتحميل ملف APK الجديد.',
  'افتح الملف المحمّل من إشعاراتك.',
  'اسمح بـ "التثبيت من مصادر غير معروفة" إذا طُلب.',
  'اضغط تثبيت ثم أعد فتح تطبيق INFOGRA.',
]

export default function UpdateAvailablePopup({ info }: { info: AppUpdateInfo }) {
  const { locale } = useI18n()
  const ar = locale === 'ar'
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let cancelled = false
    AsyncStorage.getItem(dismissKey(info.latestVersion)).then((v) => {
      if (!cancelled && v !== '1') setVisible(true)
    }).catch(() => { if (!cancelled) setVisible(true) })
    return () => { cancelled = true }
  }, [info.latestVersion])

  const dismiss = () => {
    setVisible(false)
    AsyncStorage.setItem(dismissKey(info.latestVersion), '1').catch(() => {})
  }

  const steps = ar ? STEPS_AR : STEPS_EN

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismiss}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <TouchableOpacity style={styles.close} onPress={dismiss} accessibilityRole="button" accessibilityLabel={ar ? 'إغلاق' : 'Close'}>
            <Feather name="x" size={18} color={colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.iconWrap}>
            <Feather name="arrow-up-circle" size={30} color={colors.primaryLight} />
          </View>
          <Text style={[styles.title, ar && styles.textRight]}>
            {ar ? 'تحديث متاح' : 'Update Available'}
          </Text>
          {info.latestVersion ? (
            <Text style={styles.version}>v{info.latestVersion}</Text>
          ) : null}
          <Text style={[styles.body, ar && styles.textRight]}>
            {ar
              ? (info.messageAr || 'نسخة جديدة من تطبيق INFOGRA متاحة الآن.')
              : (info.messageEn || 'A new version of the INFOGRA app is available.')}
          </Text>

          <View style={styles.steps}>
            {steps.map((step, i) => (
              <View key={i} style={[styles.stepRow, ar && styles.rtlRow]}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepText, ar && styles.textRight]}>{step}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            {info.updateUrl ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => { Linking.openURL(info.updateUrl!).catch(() => {}); dismiss() }}
                accessibilityRole="button"
              >
                <Feather name="download" size={16} color="#fff" />
                <Text style={styles.primaryBtnText}>{ar ? 'حمّل التحديث' : 'Download Update'}</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.secondaryBtn} onPress={dismiss} accessibilityRole="button">
              <Text style={styles.secondaryBtnText}>{ar ? 'لاحقًا' : 'Later'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 380, borderRadius: radius.xl, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: spacing.xl, paddingTop: spacing.lg },
  close: { position: 'absolute', top: 12, end: 12, width: 30, height: 30, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  iconWrap: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: 'rgba(52,120,246,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md, alignSelf: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: colors.text, textAlign: 'center' },
  version: { fontSize: 12, color: colors.primaryLight, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  body: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 18 },
  steps: { marginTop: spacing.lg, gap: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  stepBadge: { width: 22, height: 22, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  stepText: { flex: 1, fontSize: 12, color: colors.textDim, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10, marginTop: spacing.xl },
  primaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 44, borderRadius: radius.md, backgroundColor: colors.primary },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  secondaryBtn: { minHeight: 44, paddingHorizontal: 20, justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  secondaryBtnText: { color: colors.textDim, fontSize: 13, fontWeight: '700' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
  rtlRow: { flexDirection: 'row-reverse' },
})
