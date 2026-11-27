import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView, Switch } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../theme'
import { useI18n } from '../i18n'
import { whatsappLink } from '../api'

export default function MoreScreen() {
  const { t, locale, setLocale } = useI18n()
  const ar = locale === 'ar'
  const site = 'https://www.infogra.tech'

  const links = [
    { ar: 'من نحن', en: 'About Us', url: `${site}/about` },
    { ar: 'الخدمات', en: 'Services', url: `${site}/services` },
    { ar: 'المشاريع', en: 'Projects', url: `${site}/projects` },
    { ar: 'المدونة', en: 'Blog', url: `${site}/blog` },
    { ar: 'الأسئلة الشائعة', en: 'FAQ', url: `${site}/faq` },
    { ar: 'تواصل معنا', en: 'Contact', url: `${site}/contact` },
    { ar: 'سياسة الخصوصية', en: 'Privacy Policy', url: `${site}/privacy-policy` },
    { ar: 'الشروط والأحكام', en: 'Terms', url: `${site}/terms` },
  ]

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={styles.card}>
          <Text style={styles.logo}>INFOGRA</Text>
          <Text style={styles.tag}>{t('tagline')}</Text>
          <Text style={styles.version}>v0.1.0 — {ar ? 'نسخة داخلية' : 'Internal build'}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>{t('language')}</Text>
          <Switch value={locale === 'en'} onValueChange={(v) => setLocale(v ? 'en' : 'ar')} trackColor={{ true: colors.primary }} />
        </View>

        <Text style={styles.section}>{ar ? 'روابط سريعة' : 'Quick links'}</Text>
        {links.map((l) => (
          <TouchableOpacity key={l.url} style={styles.link} onPress={() => Linking.openURL(l.url)}>
            <Text style={styles.linkText}>{ar ? l.ar : l.en}</Text>
            <Text style={styles.arrow}>↗</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.waCard} onPress={() => Linking.openURL(whatsappLink(ar ? 'مرحبًا، محتاج مساعدة من تطبيق INFOGRA' : 'Hello, I need help from the INFOGRA app'))}>
          <Text style={styles.waTitle}>WhatsApp</Text>
          <Text style={styles.waSub}>{ar ? 'تواصل مع فريق الدعم' : 'Contact support team'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.card, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 24, alignItems: 'center', marginBottom: 20 },
  logo: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: 2 },
  tag: { color: colors.textDim, fontSize: 13, marginTop: 6 },
  version: { color: colors.accentLight, fontSize: 11, marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 20 },
  rowLabel: { color: colors.text, fontSize: 15, fontWeight: '700' },
  section: { color: colors.textDim, fontSize: 13, fontWeight: '700', marginBottom: 10, textTransform: 'uppercase' },
  link: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 8 },
  linkText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  arrow: { color: colors.textDim, fontSize: 16 },
  waCard: { backgroundColor: 'rgba(37,211,102,0.1)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(37,211,102,0.3)', padding: 16, marginTop: 10 },
  waTitle: { color: '#25D366', fontSize: 16, fontWeight: '800' },
  waSub: { color: colors.textDim, fontSize: 13, marginTop: 4 },
})
