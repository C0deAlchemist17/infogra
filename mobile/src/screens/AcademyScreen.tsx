import React from 'react'
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, radius, spacing } from '../theme'
import { useI18n } from '../i18n'
import { whatsappLink } from '../api'

interface Course {
  id: string
  icon: React.ComponentProps<typeof Feather>['name']
  gradient: [string, string]
  price: number
  titleKey: 'courseWebDev' | 'courseGraphic' | 'courseUiux'
  descKey: 'courseWebDevDesc' | 'courseGraphicDesc' | 'courseUiuxDesc'
}

const COURSES: Course[] = [
  { id: 'web-development', icon: 'code', gradient: ['#1d54b8', '#22d3ee'], price: 499, titleKey: 'courseWebDev', descKey: 'courseWebDevDesc' },
  { id: 'graphic-design', icon: 'pen-tool', gradient: ['#7c3aed', '#ec4899'], price: 399, titleKey: 'courseGraphic', descKey: 'courseGraphicDesc' },
  { id: 'ui-ux', icon: 'layers', gradient: ['#059669', '#14b8a6'], price: 449, titleKey: 'courseUiux', descKey: 'courseUiuxDesc' },
]

const PERKS = ['award', 'users', 'clock', 'refresh-cw'] as const

function enrollUrl(courseTitle: string, price: number, ar: boolean) {
  const msg = ar
    ? `مرحبًا، أريد الالتحاق بدورة "${courseTitle}" في أكاديمية INFOGRA — السعر ${price} جنيه.`
    : `Hello, I want to enroll in the "${courseTitle}" course at INFOGRA Academy — price is EGP ${price}.`
  return whatsappLink(msg)
}

function bundleUrl(ar: boolean) {
  const msg = ar
    ? 'مرحبًا، أريد الالتحاق بالباقات الثلاث في أكاديمية INFOGRA — الباقة الكاملة بـ 999 جنيه.'
    : 'Hello, I want to enroll in all three INFOGRA Academy courses — full bundle EGP 999.'
  return whatsappLink(msg)
}

export default function AcademyScreen({ navigation }: any) {
  const { t, locale } = useI18n()
  const ar = locale === 'ar'

  const open = (url: string) => {
    Linking.openURL(url).catch(() => {})
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={[styles.backRow, ar && styles.rtl]} onPress={() => navigation.goBack()} accessibilityRole="button">
          <Feather name={ar ? 'arrow-right' : 'arrow-left'} size={18} color={colors.textDim} />
          <Text style={styles.backText}>{t('back')}</Text>
        </TouchableOpacity>

        <View style={[styles.hero, ar && styles.rtl]}>
          <View style={styles.heroIcon}><Feather name="book-open" size={22} color={colors.primaryLight} /></View>
          <Text style={[styles.heroTitle, ar && styles.textRight]}>{t('academyTitle')}</Text>
          <Text style={[styles.heroHeadline, ar && styles.textRight]}>{t('academyHeadline')}</Text>
          <Text style={[styles.heroSub, ar && styles.textRight]}>{t('academySubhead')}</Text>
        </View>

        <View style={[styles.perkRow, ar && styles.rtl]}>
          {PERKS.map((icon) => (
            <View key={icon} style={styles.perkItem}>
              <Feather name={icon} size={13} color={colors.primaryLight} />
            </View>
          ))}
          <Text style={[styles.perkText, ar && styles.textRight]}>{t('academyNote')}</Text>
        </View>

        <Text style={[styles.sectionTitle, ar && styles.textRight]}>{t('academyCourses')}</Text>

        {COURSES.map((course) => (
          <View key={course.id} style={[styles.courseCard, ar && styles.rtl]}>
            <View style={styles.courseTop}>
              <View style={[styles.courseIcon, { backgroundColor: course.gradient[0] + '33' }]}>
                <Feather name={course.icon} size={20} color={course.gradient[1]} />
              </View>
              <View style={styles.courseInfo}>
                <Text style={[styles.courseTitle, ar && styles.textRight]}>{t(course.titleKey)}</Text>
                <Text style={[styles.courseDesc, ar && styles.textRight]}>{t(course.descKey)}</Text>
              </View>
              <View style={styles.priceWrap}>
                <Text style={styles.priceNum}>{course.price}</Text>
                <Text style={styles.priceCur}>{ar ? 'ج.م' : 'EGP'}</Text>
                <Text style={styles.priceTag}>{t('academyLowest')}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.enrollBtn}
              onPress={() => open(enrollUrl(t(course.titleKey), course.price, ar))}
              accessibilityRole="button"
            >
              <Feather name="message-circle" size={15} color="#fff" />
              <Text style={styles.enrollText}>{`${t('academyEnrollAr')} ${course.price} ${t('academyEGP')}`}</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Awards & recognition */}
        <View style={[styles.infoCard, ar && styles.rtl]}>
          <View style={styles.infoIcon}><Feather name="award" size={16} color="#fbbf24" /></View>
          <View style={styles.infoCopy}>
            <Text style={[styles.infoTitle, ar && styles.textRight]}>{ar ? 'تكريمات وجوائز' : 'Awards & Recognition'}</Text>
            <Text style={[styles.infoText, ar && styles.textRight]}>
              {ar
                ? 'معترف بنا في Techne Summit — أكبر فعالية تقنية وريادة أعمال في البحر المتوسط — بما فيها نسخة 2022.'
                : 'Recognized at Techne Summit — the largest tech & entrepreneurship event in the Mediterranean — including the 2022 edition.'}
            </Text>
          </View>
        </View>

        {/* Instructors */}
        <Text style={[styles.sectionTitle, ar && styles.textRight]}>{ar ? 'مدربونا' : 'Our Instructors'}</Text>
        <View style={styles.courseCard}>
          <View style={[styles.courseTop, ar && styles.rtl]}>
            <View style={styles.courseIcon}><Feather name="user-check" size={18} color={colors.primaryLight} /></View>
            <View style={styles.courseInfo}>
              <Text style={[styles.courseTitle, ar && styles.textRight]}>{ar ? 'م. عمر فرحات' : 'Eng. Omar Farahat'}</Text>
              <Text style={[styles.courseDesc, ar && styles.textRight]}>{ar ? 'مؤسس لجنة UI/UX · مهندس — مرشد طلاب من أول تصميم لمنتجات حقيقية' : 'Founder, UI/UX Committee · Engineer — mentors students from first design to real products'}</Text>
            </View>
          </View>
        </View>

        {/* Student success */}
        <View style={[styles.infoCard, ar && styles.rtl]}>
          <View style={styles.infoIcon}><Feather name="globe" size={16} color="#34d399" /></View>
          <View style={styles.infoCopy}>
            <Text style={[styles.infoTitle, ar && styles.textRight]}>{ar ? 'طلابنا بيشتغلوا في شركات عالمية' : 'Our students work at global companies'}</Text>
            <Text style={[styles.infoText, ar && styles.textRight]}>
              {ar
                ? 'خريجونا شغالين عن بُعد من كندا وأوروبا والخليج وأمريكا — كندا · الإمارات · السعودية · أوروبا · أمريكا'
                : 'Our graduates work remotely from Canada, Europe, the Gulf & the US — Canada · UAE · Saudi Arabia · Europe · USA'}
            </Text>
          </View>
        </View>

        <View style={[styles.bundleCard, ar && styles.rtl]}>
          <View style={styles.bundleIcon}><Feather name="gift" size={18} color="#34d399" /></View>
          <View style={styles.bundleInfo}>
            <Text style={[styles.bundleTitle, ar && styles.textRight]}>{t('academyBundle')}</Text>
            <Text style={styles.bundlePrice}><Text style={styles.bundlePriceNum}>{t('academyBundlePrice')}</Text> {ar ? 'ج.م' : 'EGP'}</Text>
          </View>
          <TouchableOpacity style={styles.bundleBtn} onPress={() => open(bundleUrl(ar))} accessibilityRole="button">
            <Feather name="message-circle" size={14} color="#052e22" />
            <Text style={styles.bundleBtnText}>{t('academyEnroll')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 32 },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  backText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  hero: { alignItems: 'center', paddingVertical: 22, paddingHorizontal: 16, borderRadius: radius.xl, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  heroIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(52,120,246,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroTitle: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  heroHeadline: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 6, textAlign: 'center' },
  heroSub: { color: colors.textDim, fontSize: 11, marginTop: 8, textAlign: 'center', lineHeight: 17 },
  perkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
  perkItem: { width: 26, height: 26, borderRadius: 9, backgroundColor: 'rgba(52,120,246,0.12)', alignItems: 'center', justifyContent: 'center' },
  perkText: { flex: 1, color: colors.textMuted, fontSize: 9, lineHeight: 14 },
  sectionTitle: { color: colors.text, fontSize: 13, fontWeight: '800', marginBottom: 10 },
  courseCard: { padding: 14, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  courseTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  courseIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  courseInfo: { flex: 1 },
  courseTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  courseDesc: { color: colors.textMuted, fontSize: 9, marginTop: 4, lineHeight: 14 },
  priceWrap: { alignItems: 'center' },
  priceNum: { color: colors.text, fontSize: 17, fontWeight: '900' },
  priceCur: { color: colors.textMuted, fontSize: 8, fontWeight: '700' },
  priceTag: { color: '#34d399', fontSize: 7, fontWeight: '700', marginTop: 2 },
  enrollBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 12, minHeight: 40, borderRadius: radius.md, backgroundColor: '#25D366' },
  enrollText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, padding: 13, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  infoIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  infoCopy: { flex: 1 },
  infoTitle: { color: colors.text, fontSize: 11, fontWeight: '800' },
  infoText: { color: colors.textDim, fontSize: 9, marginTop: 4, lineHeight: 14 },
  bundleCard: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 4, padding: 14, borderRadius: radius.lg, backgroundColor: 'rgba(52,211,153,0.08)', borderWidth: 1, borderColor: 'rgba(52,211,153,0.25)' },
  bundleIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(52,211,153,0.15)', alignItems: 'center', justifyContent: 'center' },
  bundleInfo: { flex: 1 },
  bundleTitle: { color: colors.text, fontSize: 11, fontWeight: '800' },
  bundlePrice: { color: colors.textMuted, fontSize: 10, marginTop: 3 },
  bundlePriceNum: { color: '#34d399', fontSize: 16, fontWeight: '900' },
  bundleBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, minHeight: 36, borderRadius: radius.md, backgroundColor: '#34d399' },
  bundleBtnText: { color: '#052e22', fontSize: 10, fontWeight: '800' },
})
