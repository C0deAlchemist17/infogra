import React from 'react'
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { useI18n } from '../i18n'
import { colors, radius, spacing } from '../theme'
import type { AppUpdateInfo } from '../appUpdate'

export default function ForceUpdateScreen({ info }: { info: AppUpdateInfo }) {
  const { locale } = useI18n()
  const ar = locale === 'ar'

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.iconWrap}>
          <Feather name="download-cloud" size={34} color={colors.primaryLight} />
        </View>
        <Text style={[styles.title, ar && styles.textRight]}>
          {ar ? 'تحديث مطلوب' : 'Update Required'}
        </Text>
        <Text style={[styles.body, ar && styles.textRight]}>
          {ar
            ? (info.messageAr || 'إصدار جديد من تطبيق INFOGRA متاح. حدّث التطبيق للمتابعة في استخدامه.')
            : (info.messageEn || 'A new version of the INFOGRA app is available. Please update to continue.')}
        </Text>
        {info.latestVersion ? (
          <Text style={styles.version}>
            {ar ? 'أحدث إصدار' : 'Latest version'}: {info.latestVersion}
          </Text>
        ) : null}
        {info.updateUrl ? (
          <TouchableOpacity
            style={styles.button}
            onPress={() => Linking.openURL(info.updateUrl!).catch(() => {})}
            accessibilityRole="button"
          >
            <Feather name="download" size={18} color="#fff" />
            <Text style={styles.buttonText}>{ar ? 'حمّل التحديث الآن' : 'Download Update'}</Text>
          </TouchableOpacity>
        ) : null}
        <Text style={[styles.hint, ar && styles.textRight]}>
          {ar
            ? 'بعد التثبيت افتح التطبيق مرة أخرى — سيتم تجاوز هذا الشاشة تلقائيًا.'
            : 'After installing, reopen the app — this screen will go away automatically.'}
        </Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  iconWrap: {
    width: 76, height: 76, borderRadius: radius.lg,
    backgroundColor: colors.primary + '22',
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.sm, textAlign: 'center' },
  body: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 22, maxWidth: 340 },
  version: { fontSize: 12, color: colors.primaryLight, marginTop: spacing.md, fontWeight: '600' },
  button: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: spacing.xl, paddingHorizontal: 28, paddingVertical: 14,
    borderRadius: radius.md, backgroundColor: colors.primary,
  },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  hint: { fontSize: 11, color: colors.textMuted, marginTop: spacing.lg, textAlign: 'center', maxWidth: 300 },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
