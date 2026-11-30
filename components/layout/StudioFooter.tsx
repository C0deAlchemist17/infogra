'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useScrollTrigger } from '@/hooks/useScrollTrigger'
import { siteConfig, footerNavigation } from '@/lib/navigation'
import { useLanguage } from '@/providers/LanguageProvider'
import { Facebook, Instagram, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react'
import { t, type TranslationKey } from '@/lib/translations'

const footerLinkTranslations: Record<string, TranslationKey> = {
  '/about': 'footer.linkAbout',
  '/team': 'footer.linkTeam',
  '/case-studies': 'footer.linkCaseStudies',
  '/portfolio': 'footer.linkPortfolio',
  '/services#web-development': 'footer.linkWebDev',
  '/services#ui-ux': 'footer.linkUiUx',
  '/services#marketing': 'footer.linkMarketing',
  '/services#consulting': 'footer.linkConsulting',
  '/academy': 'footer.linkAcademy',
  '/faq': 'footer.linkFaq',
  '/industries': 'footer.linkIndustries',
  '/contact': 'footer.linkContact',
  '/privacy-policy': 'footer.linkPrivacy',
  '/terms': 'footer.linkTerms',
}

const StudioFooter = () => {
  const { elementRef, hasBeenVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })
  const { locale, isRTL } = useLanguage()
  const ar = locale === 'ar'

  const socialLinks = [
    { name: 'Facebook', href: 'https://www.facebook.com/infogra', icon: Facebook },
    { name: 'Instagram', href: 'https://www.instagram.com/infogra', icon: Instagram },
    { name: 'Twitter', href: 'https://twitter.com/infogra', icon: Twitter },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/company/infogra', icon: Linkedin },
  ]

  return (
    <footer ref={elementRef} className="relative py-12 border-t border-white/5" role="contentinfo">
      <div className="container mx-auto px-[3%] max-w-[1600px] relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={hasBeenVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.8 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-16">
            <div className="col-span-2 lg:col-span-2">
              <Link href="/" className="text-display-lg md:text-display-xl font-bold gradient-text mb-4 block" aria-label="INFOGRA Home">INFOGRA</Link>
              <p className="text-body-lg text-white/70 font-light leading-relaxed max-w-md">
                {ar ? 'نصمم تجارب رقمية حيث يلتقي التصميم المبتكر مع التطوير القوي.' : 'We architect digital experiences where innovative design meets powerful development.'}
              </p>
              <div className="flex gap-4 mt-6">
                {socialLinks.map((social) => (
                  <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-accent-primary hover:border-accent-primary transition-all" aria-label={social.name}>
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {Object.entries(footerNavigation).map(([sectionName, links]) => (
              <div key={sectionName}>
                <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-6">
                  {t(locale, `footer.${sectionName}` as TranslationKey)}
                </h3>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.name}>
                      <Link href={link.href} className="text-sm text-white/60 hover:text-accent-primary transition-colors">
                        {t(locale, footerLinkTranslations[link.href]) || link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <hr className="border-white/5 mb-10" />

          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4 text-sm text-white/50">
              <span>{ar ? 'جميع الحقوق محفوظة' : 'All rights reserved'} © {new Date().getFullYear()} INFOGRA.</span>
              <a href="/privacy-policy" className="hover:text-white transition-colors">{ar ? 'سياسة الخصوصية' : 'Privacy Policy'}</a>
              <a href="/terms" className="hover:text-white transition-colors">{ar ? 'شروط الخدمة' : 'Terms of Service'}</a>
            </div>

            <div className="flex items-center gap-5 text-sm text-white/50">
              <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Mail className="w-4 h-4" />
                <span>{siteConfig.email}</span>
              </a>
              <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Phone className="w-4 h-4" />
                <span>{siteConfig.phone}</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}

export default StudioFooter
