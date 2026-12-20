'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useScrollTrigger } from '@/hooks/useScrollTrigger'
import { useCustomCursor } from '@/hooks/useCustomCursor'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Code, Smartphone, Palette, Megaphone, Brain, Cloud, Cpu, BarChart, ArrowRight, Sparkles, CheckCircle, ChevronRight, Zap, Globe, Wrench } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import ServiceRequestForm from '@/components/services/ServiceRequestForm'

const GRADIENTS = ['from-blue-500 to-cyan-500', 'from-purple-500 to-pink-500', 'from-pink-500 to-rose-500', 'from-orange-500 to-amber-500', 'from-emerald-500 to-teal-500', 'from-indigo-500 to-blue-500']

function dynamicServicePrice(s: any) {
  switch (s.priceDisplay) {
    case 'exact': return `${s.priceFixed ?? '—'} EGP`
    case 'starting': return `from ${s.priceStarting ?? '—'} EGP`
    case 'range': return `${s.priceMin ?? '—'}–${s.priceMax ?? '—'} EGP`
    default: return 'Request a quote'
  }
}

function toServiceCard(s: any, i: number) {
  const price = dynamicServicePrice(s)
  const duration = s.estimatedDurationMax ? `Up to ${Math.round(s.estimatedDurationMax / 60)}h` : ''
  const features = [price, duration, s.warrantyAvailable ? `Warranty: ${s.warrantyDuration || 'available'}` : ''].filter(Boolean)
  return {
    id: s.slug || s.id,
    requestId: s.id,
    requestName: s.nameEn,
    icon: Wrench,
    image: s.mainImage || s.images?.[0] || '/assets/img/work-2.png',
    imageFit: 'cover',
    imageAlt: s.nameEn,
    imageAltAr: s.nameAr || s.nameEn,
    title: s.nameEn,
    titleAr: s.nameAr || s.nameEn,
    description: s.shortDescription || s.description || '',
    descriptionAr: s.shortDescription || s.description || '',
    features,
    featuresAr: features,
    gradient: GRADIENTS[i % GRADIENTS.length],
    stats: { projects: '—', satisfaction: '—' },
  }
}

const services = [
  {
    icon: Code,
    id: 'web-development',
    image: '/assets/img/work-2.png',
    imageFit: 'cover',
    imageAlt: 'Kareem Hafez Toolshop e-commerce website project preview',
    imageAltAr: 'معاينة مشروع متجر كريم حافظ الإلكتروني',
    title: 'Web Development',
    titleAr: 'تطوير المواقع',
    description: 'Custom web applications built with Next.js, React, and modern technologies. Scalable, performant, and SEO-optimized.',
    descriptionAr: 'تطبيقات ويب مخصصة مبنية بتقنيات حديثة زي Next.js و React. قابلة للتوسع وعالية الأداء ومُحسّنة لمحركات البحث.',
    features: ['Next.js & React', 'E-commerce Platforms', 'API Integration', 'Performance Optimization'],
    featuresAr: ['Next.js و React', 'منصات التجارة الإلكترونية', 'تكامل APIs', 'تحسين الأداء'],
    gradient: 'from-blue-500 to-cyan-500',
    stats: { projects: '150+', satisfaction: '98%' }
  },
  {
    icon: Smartphone,
    id: 'mobile-apps',
    image: '/assets/img/design/275204087_5706158896067343_1428840266121100182_n.jpg',
    imageFit: 'contain',
    imageAlt: 'Mobile app sign-in interface design',
    imageAltAr: 'تصميم واجهة تسجيل الدخول لتطبيق موبايل',
    title: 'Mobile Apps',
    titleAr: 'تطبيقات الموبايل',
    description: 'Native and cross-platform mobile applications for iOS and Android with seamless user experiences.',
    descriptionAr: 'تطبيقات موبايل أصلية ومتعددة المنصات لنظامي iOS و Android بتجربة استخدام سلسة.',
    features: ['iOS & Android', 'React Native', 'Push Notifications', 'Offline Support'],
    featuresAr: ['iOS و Android', 'React Native', 'الإشعارات الفورية', 'الدعم دون اتصال'],
    gradient: 'from-purple-500 to-pink-500',
    stats: { projects: '80+', satisfaction: '96%' }
  },
  {
    icon: Palette,
    id: 'ui-ux',
    image: '/assets/img/design/UI&UX plan 01 (ps).jpg',
    imageFit: 'contain',
    imageAlt: 'AZ-SENCS UI/UX bootcamp and design thinking poster',
    imageAltAr: 'ملصق معسكر AZ-SENCS لتصميم UI/UX والتفكير التصميمي',
    title: 'UI/UX Design',
    titleAr: 'تصميم UI/UX',
    description: 'User-centered design that combines aesthetics with functionality to create intuitive digital experiences.',
    descriptionAr: 'تصميم يركز على المستخدم يجمع بين الجماليات والوظائفية لتجارب رقمية بديهية.',
    features: ['User Research', 'Wireframing', 'Prototyping', 'Design Systems'],
    featuresAr: ['أبحاث المستخدم', 'الهيكلة', 'النماذج الأولية', 'أنظمة التصميم'],
    gradient: 'from-pink-500 to-rose-500',
    stats: { projects: '200+', satisfaction: '99%' }
  },
  {
    icon: Megaphone,
    id: 'marketing',
    image: '/assets/img/design/photo_2023-10-30_23-04-30.jpg',
    imageFit: 'contain',
    imageAlt: 'Restaurant digital campaign design example',
    imageAltAr: 'مثال على تصميم حملة رقمية لمطعم',
    title: 'Digital Marketing',
    titleAr: 'التسويق الرقمي',
    description: 'Data-driven digital marketing strategies to grow your online presence and drive conversions.',
    descriptionAr: 'استراتيجيات تسويق رقمي مبنية على البيانات لنمو حضورك أونلاين وزيادة التحويلات.',
    features: ['SEO', 'Social Media', 'Content Strategy', 'Analytics'],
    featuresAr: ['تحسين محركات البحث', 'وسائل التواصل', 'استراتيجية المحتوى', 'التحليلات'],
    gradient: 'from-orange-500 to-amber-500',
    stats: { projects: '100+', satisfaction: '95%' }
  },
  {
    icon: Brain,
    id: 'ai',
    image: '/assets/img/design/work-4.jpg',
    imageFit: 'cover',
    imageAlt: 'Code Alchemist digital technology artwork',
    imageAltAr: 'عمل فني رقمي لمشروع Code Alchemist التقني',
    title: 'AI Solutions',
    titleAr: 'حلول الذكاء الاصطناعي',
    description: 'Intelligent automation and AI-powered features to enhance your digital products and workflows.',
    descriptionAr: 'أتمتة ذكية وميزات مدعومة بالذكاء الاصطناعي لتطوير منتجاتك وسير عملك الرقمي.',
    features: ['Chatbots', 'ML Integration', 'Process Automation', 'Data Analytics'],
    featuresAr: ['روبوتات الدردشة', 'تكامل تعلم الآلة', 'أتمتة العمليات', 'تحليل البيانات'],
    gradient: 'from-green-500 to-emerald-500',
    stats: { projects: '50+', satisfaction: '97%' }
  },
  {
    icon: Cloud,
    id: 'cloud',
    image: '/assets/img/hab en/Screenshot 2025-09-18 190357.png',
    imageFit: 'cover',
    imageAlt: 'HAB Constructions website project preview',
    imageAltAr: 'معاينة مشروع موقع HAB Constructions',
    title: 'Cloud Services',
    titleAr: 'الخدمات السحابية',
    description: 'Scalable cloud infrastructure, deployment, and DevOps solutions for enterprise-grade applications.',
    descriptionAr: 'بنية تحتية سحابية قابلة للتوسع، نشر وحلول DevOps لتطبيقات بمستوى المؤسسات.',
    features: ['AWS & Azure', 'CI/CD Pipelines', 'Container Orchestration', 'Monitoring'],
    featuresAr: ['AWS و Azure', 'خطوط CI/CD', 'تنسيق الحاويات', 'المراقبة'],
    gradient: 'from-indigo-500 to-violet-500',
    stats: { projects: '75+', satisfaction: '98%' }
  },
  {
    icon: Globe,
    id: 'branding',
    image: '/assets/img/design/random logo/BAKER V1.jpg',
    imageFit: 'contain',
    imageAlt: 'Bakery brand identity design',
    imageAltAr: 'تصميم هوية بصرية لمخبز',
    title: 'Brand Strategy',
    titleAr: 'استراتيجية العلامة التجارية',
    description: 'Complete brand identity solutions including logos, visual guidelines, and brand strategy.',
    descriptionAr: 'حلول هوية بصرية متكاملة تشمل الشعارات والدلائل البصرية واستراتيجية العلامة.',
    features: ['Logo Design', 'Brand Guidelines', 'Visual Identity', 'Brand Strategy'],
    featuresAr: ['تصميم الشعار', 'دليل العلامة', 'الهوية البصرية', 'استراتيجية العلامة'],
    gradient: 'from-teal-500 to-cyan-500',
    stats: { projects: '120+', satisfaction: '99%' }
  },
  {
    icon: Zap,
    id: 'consulting',
    image: '/assets/img/alkunaizan/portfolio-details-1.jpg',
    imageFit: 'cover',
    imageAlt: 'Al Khunaizan law firm website project preview',
    imageAltAr: 'معاينة مشروع موقع شركة الخنيزان للمحاماة',
    title: 'Consulting',
    titleAr: 'الاستشارات',
    description: 'Strategic technology consulting to guide your digital transformation journey.',
    descriptionAr: 'استشارات تقنية استراتيجية لتوجيه رحلة التحول الرقمي الخاصة بك.',
    features: ['Tech Audits', 'Architecture Review', 'Digital Strategy', 'Team Training'],
    featuresAr: ['مراجعات تقنية', 'مراجعة البنية', 'الاستراتيجية الرقمية', 'تدريب الفرق'],
    gradient: 'from-yellow-500 to-orange-500',
    stats: { projects: '60+', satisfaction: '96%' }
  },
]

const processSteps = [
  { step: '01', title: 'Discovery', titleAr: 'الاكتشاف', description: 'We analyze your needs, goals, and target audience to create a strategic roadmap.', descriptionAr: 'نحلل احتياجاتك وأهدافك وجمهورك المستهدف لوضع خارطة طريق استراتيجية.' },
  { step: '02', title: 'Design', titleAr: 'التصميم', description: 'Our designers craft beautiful, intuitive interfaces that delight users.', descriptionAr: 'مصممونا يصممون واجهات جميلة وبديهية تسعد المستخدمين.' },
  { step: '03', title: 'Develop', titleAr: 'التطوير', description: 'Engineers build robust, scalable solutions using cutting-edge technologies.', descriptionAr: 'مهندسونا يبنون حلول قوية وقابلة للتوسع بأحدث التقنيات.' },
  { step: '04', title: 'Deploy', titleAr: 'الإطلاق', description: 'We launch, monitor, and optimize to ensure peak performance.', descriptionAr: 'نطلق المشروع ونراقبه ونحسّنه لضمان أفضل أداء.' },
]

export default function ServicesPage() {
  const { elementRef: heroRef, hasBeenVisible: heroVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })
  const { elementRef: servicesRef, hasBeenVisible: servicesVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })
  const { elementRef: processRef, hasBeenVisible: processVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })
  const { elementRef: ctaRef, hasBeenVisible: ctaVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })

  const { addHoverEffect, removeHoverEffect } = useCustomCursor()
  const { locale, isRTL } = useLanguage()
  const ar = locale === 'ar'

  const [dynamicServices, setDynamicServices] = useState<any[] | null>(null)
  const [requestTarget, setRequestTarget] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    fetch('/api/services')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.services?.length) setDynamicServices(d.services) })
      .catch(() => {})
  }, [])

  const displayServices = dynamicServices
    ? dynamicServices.map(toServiceCard)
    : services

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background-primary/30 via-background-primary/60 to-background-primary" />
        
        <div className="container mx-auto px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={heroVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={heroVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.3, duration: 1.2 }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass border border-border-subtle mb-8"
            >
              <Sparkles className="w-5 h-5 text-accent-highlight" />
              <span className="text-small text-text-secondary">{ar ? 'خدماتنا' : 'What We Do'}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={heroVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.5, duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-display-xs md:text-display lg:text-display-xl font-bold text-text-primary mb-8 leading-tight"
            >
              <span className="gradient-text">{ar ? 'خدمات رقمية' : 'Premium Digital'}</span>
              <br />
              <span className="text-text-primary">{ar ? 'باحترافية' : 'Services'}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 40 }}
              animate={heroVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.8, duration: 1.5 }}
              className="text-body-lg md:text-h4 lg:text-h3 text-text-secondary mb-12 max-w-3xl mx-auto leading-relaxed"
            >
              {ar ? 'حلول رقمية متكاملة بدقة وإبداع وأحدث التقنيات.' : 'End-to-end digital solutions crafted with precision, creativity, and cutting-edge technology.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={heroVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 1.1, duration: 1.5 }}
              className="flex flex-col sm:flex-row gap-6 justify-center"
            >
              <Link href="/contact">
                <Button size="xl" variant="premium" className="group">
                  {ar ? 'ابدأ مشروعك' : 'Start Your Project'}
                  {isRTL ? <ArrowRight className="w-5 h-5 ms-2 -scale-x-100 group-hover:-translate-x-1 transition-transform" /> : <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />}
                </Button>
              </Link>
              <Link href="/portfolio">
                <Button size="xl" variant="outline" className="group glass border-border-subtle">
                  {ar ? 'شاهد أعمالنا' : 'View Our Work'}
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section ref={servicesRef} className="relative py-24">
        <div className="container mx-auto px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayServices.map((service, index) => (
              <motion.div
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 40 }}
                animate={servicesVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.1, duration: 0.8, ease: 'easeOut' }}
                onMouseEnter={addHoverEffect}
                onMouseLeave={removeHoverEffect}
              >
                <Card className="h-full overflow-hidden glass border-border-subtle hover:border-accent-primary/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-glow group">
                  <div className={`relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${service.gradient}`}>
                    <Image
                      src={service.image}
                      alt={ar ? service.imageAltAr : service.imageAlt}
                      fill
                      className={`${service.imageFit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-700 group-hover:scale-105`}
                      sizes="(max-width: 767px) 85vw, (max-width: 1023px) 45vw, 22vw"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/5" />
                    <div className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'} flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${service.gradient} shadow-lg`}>
                      <service.icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <CardContent className="p-6 sm:p-8">
                    
                    <h3 className="text-h4 font-bold text-text-primary mb-3 group-hover:text-accent-primary transition-colors">
                      {ar ? service.titleAr : service.title}
                    </h3>
                    
                    <p className="text-body text-text-secondary mb-6 leading-relaxed">
                      {ar ? service.descriptionAr : service.description}
                    </p>

                    <ul className="space-y-2 mb-6">
                      {(ar ? service.featuresAr : service.features).map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-small text-text-tertiary">
                          <CheckCircle className="w-4 h-4 text-accent-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
                      <div className="flex gap-4">
                        <div className="text-center">
                          <div className="text-small font-bold text-accent-primary">{service.stats.projects}</div>
                          <div className="text-caption text-text-tertiary">{ar ? 'مشاريع' : 'Projects'}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-small font-bold text-accent-success">{service.stats.satisfaction}</div>
                          <div className="text-caption text-text-tertiary">{ar ? 'رضا العملاء' : 'Satisfaction'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {(service as any).requestId && (
                          <Button size="sm" variant="outline" className="border-accent-primary/50 text-accent-primary hover:bg-accent-primary/10"
                            onClick={(e) => { e.preventDefault(); setRequestTarget({ id: (service as any).requestId, name: service.title }) }}>
                            {ar ? 'اطلب الخدمة' : 'Request'}
                          </Button>
                        )}
                        <ChevronRight className="w-5 h-5 text-text-tertiary group-hover:text-accent-primary group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section ref={processRef} className="relative py-24 bg-background-secondary/50">
        <div className="container mx-auto px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={processVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-h2 font-bold text-text-primary mb-6">{ar ? 'منهجيتنا' : 'Our Process'}</h2>
            <p className="text-body-lg text-text-secondary max-w-2xl mx-auto">
              {ar ? 'منهجية مجرّبة تحقق نتائج استثنائية في كل مرة' : 'A proven methodology that delivers exceptional results every time'}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 40 }}
                animate={processVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.15, duration: 0.8 }}
                className="text-center"
              >
                <div className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-h3 font-bold text-white">{step.step}</span>
                </div>
                <h3 className="text-h4 font-bold text-text-primary mb-3">{ar ? step.titleAr : step.title}</h3>
                <p className="text-body text-text-secondary">{ar ? step.descriptionAr : step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section ref={ctaRef} className="py-20 md:py-32">
        <div className="container mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={ctaVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.5 }}
          >
            <Card className="bg-gradient-primary border-none text-white overflow-hidden">
              <CardContent className="relative p-6 sm:p-8 md:p-16">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
                
                <div className="relative z-10 text-center max-w-3xl mx-auto">
                  <h2 className="text-h2 font-bold mb-6">{ar ? 'جاهز تبدأ مشروعك؟' : 'Ready to Start Your Project?'}</h2>
                  <p className="text-body-lg mb-10 opacity-90 leading-relaxed">
                    Let&apos;s create something amazing together. Get in touch and let&apos;s discuss how we can help bring your vision to life.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-6 justify-center">
                    <Link href="/contact">
                      <Button size="xl" className="bg-white text-accent-primary hover:bg-background-tertiary">
                        {ar ? 'تواصل معنا' : 'Get in Touch'}
                        {isRTL ? <ArrowRight className="w-5 h-5 ms-2 -scale-x-100" /> : <ArrowRight className="w-5 h-5 ml-2" />}
                      </Button>
                    </Link>
                    <Link href="/store/pc-builder">
                      <Button size="xl" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-accent-primary">
                        {ar ? 'ركّب جهازك' : 'Build Your PC'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {requestTarget && (
        <ServiceRequestForm
          serviceId={requestTarget.id}
          serviceName={requestTarget.name}
          onClose={() => setRequestTarget(null)}
        />
      )}
    </div>
  )
}
