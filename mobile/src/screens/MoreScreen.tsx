import React from 'react'
import { Alert, Linking, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, radius, spacing } from '../theme'
import { useI18n } from '../i18n'
import { whatsappLink } from '../api'

const SITE = 'https://www.infogra.tech'

const LINKS: { key: string; ar: string; en: string; path: string; icon: React.ComponentProps<typeof Feather>['name'] }[] = [
  { key: 'about', ar: 'من نحن', en: 'About INFOGRA', path: '/about', icon: 'info' },
  { key: 'services', ar: 'الخدمات', en: 'Services', path: '/services', icon: 'tool' },
  { key: 'projects', ar: 'المشاريع', en: 'Projects', path: '/projects', icon: 'briefcase' },
  { key: 'faq', ar: 'الأسئلة الشائعة', en: 'FAQs', path: '/faq', icon: 'help-circle' },
  { key: 'contact', ar: 'تواصل معنا', en: 'Contact us', path: '/contact', icon: 'mail' },
  { key: 'privacy', ar: 'سياسة الخصوصية', en: 'Privacy policy', path: '/privacy-policy', icon: 'shield' },
  { key: 'terms', ar: 'الشروط والأحكام', en: 'Terms & conditions', path: '/terms', icon: 'file-text' },
]

export default function MoreScreen({ navigation }: any) {
  const { t, locale, setLocale } = useI18n()
  const ar = locale === 'ar'

  const openUrl = async (url: string) => {
    try {
      await Linking.openURL(url)
    } catch (error) {
      console.error('Unable to open external INFOGRA link.', error)
      Alert.alert(ar ? 'تعذر فتح الرابط' : 'Could not open link', ar ? 'تحقق من اتصالك وحاول مرة أخرى.' : 'Check your connection and try again.')
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.pageHeading, ar && styles.rtl]}>
          <View>
            <Text style={[styles.title, ar && styles.textRight]}>{t('more')}</Text>
            <Text style={[styles.subtitle, ar && styles.textRight]}>{ar ? 'معلومات وإعدادات التطبيق' : 'App information and preferences'}</Text>
          </View>
          <View style={styles.headingIcon}><Feather name="grid" size={18} color={colors.primaryLight} /></View>
        </View>

        <View style={styles.brandCard}>
          <View style={[styles.brandTop, ar && styles.rtl]}>
            <View style={styles.brandMark}><Feather name="cpu" size={20} color={colors.primaryLight} /></View>
            <View style={styles.brandCopy}>
              <Text style={[styles.logo, ar && styles.textRight]}>INFOGRA</Text>
              <Text style={[styles.tagline, ar && styles.textRight]}>{t('tagline')}</Text>
            </View>
            <View style={styles.versionBadge}><Text style={styles.versionText}>0.1.2</Text></View>
          </View>
          <View style={styles.brandRule} />
          <Text style={[styles.brandNote, ar && styles.textRight]}>{ar ? 'حلول تقنية موثوقة، وخدمة تبدأ من احتياجك.' : 'Trusted technology and support built around what you need.'}</Text>
        </View>

        <TouchableOpacity style={[styles.maintenanceCard, ar && styles.rtl]} onPress={() => navigation.navigate('Academy')} accessibilityRole="button">
          <View style={styles.maintenanceIcon}><Feather name="book-open" size={18} color={colors.primaryLight} /></View>
          <View style={styles.maintenanceCopy}>
            <Text style={[styles.maintenanceTitle, ar && styles.textRight]}>{t('academy')}</Text>
            <Text style={[styles.maintenanceSub, ar && styles.textRight]}>{t('academySub')}</Text>
          </View>
          <Feather name={ar ? 'chevron-left' : 'chevron-right'} size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.maintenanceCard, ar && styles.rtl]} onPress={() => navigation.navigate('Maintenance')} accessibilityRole="button">
          <View style={styles.maintenanceIcon}><Feather name="tool" size={18} color={colors.primaryLight} /></View>
          <View style={styles.maintenanceCopy}>
            <Text style={[styles.maintenanceTitle, ar && styles.textRight]}>{t('serviceCenter')}</Text>
            <Text style={[styles.maintenanceSub, ar && styles.textRight]}>{ar ? 'اطلب صيانة أو تابع طلبك الحالي' : 'Request maintenance or follow up on a request'}</Text>
          </View>
          <Feather name={ar ? 'chevron-left' : 'chevron-right'} size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={[styles.languageCard, ar && styles.rtl]}>
          <View style={styles.languageIcon}><Feather name="globe" size={16} color={colors.textDim} /></View>
          <View style={styles.languageCopy}>
            <Text style={[styles.rowTitle, ar && styles.textRight]}>{ar ? 'لغة التطبيق' : 'App language'}</Text>
            <Text style={[styles.rowSubtitle, ar && styles.textRight]}>{ar ? 'العربية' : 'English'}</Text>
          </View>
          <Switch
            value={locale === 'en'}
            onValueChange={(value) => setLocale(value ? 'en' : 'ar')}
            trackColor={{ false: colors.surfaceRaised, true: colors.primary }}
            thumbColor={colors.white}
            accessibilityLabel={t('language')}
          />
        </View>

        <View style={[styles.sectionHeading, ar && styles.rtl]}>
          <Text style={[styles.sectionTitle, ar && styles.textRight]}>{ar ? 'روابط INFOGRA' : 'INFOGRA links'}</Text>
          <Text style={styles.sectionCaption}>{LINKS.length}</Text>
        </View>
        <View style={styles.linksCard}>
          {LINKS.map((link, index) => (
            <TouchableOpacity
              key={link.key}
              style={[styles.linkRow, ar && styles.rtl, index === LINKS.length - 1 && styles.lastLink]}
              onPress={() => void openUrl(`${SITE}${link.path}`)}
              accessibilityRole="link"
            >
              <View style={styles.linkIcon}><Feather name={link.icon} size={15} color={colors.textDim} /></View>
              <Text style={[styles.linkText, ar && styles.textRight]}>{ar ? link.ar : link.en}</Text>
              <Feather name="external-link" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.supportCard, ar && styles.rtl]}
          onPress={() => void openUrl(whatsappLink(ar ? 'مرحبًا، أحتاج مساعدة من تطبيق INFOGRA.' : 'Hello, I need help with the INFOGRA app.'))}
          accessibilityRole="button"
        >
          <View style={styles.supportIcon}><Feather name="message-circle" size={17} color={colors.white} /></View>
          <View style={styles.supportCopy}>
            <Text style={[styles.supportTitle, ar && styles.textRight]}>{ar ? 'تواصل مع فريق الدعم' : 'Talk to our support team'}</Text>
            <Text style={[styles.supportSubtitle, ar && styles.textRight]}>{ar ? 'نحن هنا لمساعدتك عبر واتساب' : 'We’re here to help you on WhatsApp'}</Text>
          </View>
          <Feather name={ar ? 'arrow-left' : 'arrow-right'} size={16} color={colors.white} />
        </TouchableOpacity>

        <Text style={styles.footerNote}>INFOGRA · {ar ? 'التكنولوجيا والحلول الذكية' : 'Technology & Smart Solutions'}</Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: 28 },
  pageHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  title: { color: colors.text, fontSize: 25, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: 10, marginTop: 4 },
  headingIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  brandCard: { padding: 16, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  brandTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandMark: { width: 43, height: 43, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,120,246,0.14)' },
  brandCopy: { flex: 1 },
  logo: { color: colors.text, fontSize: 17, fontWeight: '900', letterSpacing: 1.5 },
  tagline: { color: colors.textMuted, fontSize: 9, marginTop: 3 },
  versionBadge: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: radius.pill, backgroundColor: colors.surface },
  versionText: { color: colors.textMuted, fontSize: 8, fontWeight: '700' },
  brandRule: { height: 1, backgroundColor: colors.border, marginVertical: 13 },
  brandNote: { color: colors.textDim, fontSize: 10, lineHeight: 16 },
  maintenanceCard: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 12, padding: 13, borderRadius: radius.lg, backgroundColor: 'rgba(52,120,246,0.1)', borderWidth: 1, borderColor: 'rgba(118,168,255,0.2)' },
  maintenanceIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: 'rgba(52,120,246,0.16)' },
  maintenanceCopy: { flex: 1 },
  maintenanceTitle: { color: colors.text, fontSize: 11, fontWeight: '800' },
  maintenanceSub: { color: colors.textMuted, fontSize: 9, marginTop: 4 },
  languageCard: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, padding: 12, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  languageIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: colors.surface },
  languageCopy: { flex: 1 },
  rowTitle: { color: colors.text, fontSize: 10, fontWeight: '800' },
  rowSubtitle: { color: colors.textMuted, fontSize: 9, marginTop: 3 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 23, marginBottom: 9 },
  sectionTitle: { color: colors.text, fontSize: 12, fontWeight: '800' },
  sectionCaption: { color: colors.textMuted, fontSize: 9 },
  linksCard: { paddingHorizontal: 11, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  linkRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  lastLink: { borderBottomWidth: 0 },
  linkIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.surface },
  linkText: { flex: 1, color: colors.textDim, fontSize: 10, fontWeight: '600' },
  supportCard: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, padding: 13, borderRadius: radius.lg, backgroundColor: '#168A69' },
  supportIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)' },
  supportCopy: { flex: 1 },
  supportTitle: { color: colors.white, fontSize: 11, fontWeight: '800' },
  supportSubtitle: { color: 'rgba(255,255,255,0.78)', fontSize: 9, marginTop: 3 },
  footerNote: { color: colors.textMuted, fontSize: 8, textAlign: 'center', marginTop: 20 },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
