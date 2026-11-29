'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/providers/LanguageProvider'

type PublicPage = 'case-studies' | 'industries' | 'portfolio' | 'privacy-policy' | 'team' | 'terms'

const caseStudies = [
  {
    title: 'Alkhunaizan Law Firm',
    category: { en: 'Web Development', ar: 'تطوير المواقع' },
    description: {
      en: 'A complete digital presence for a leading law firm, with bilingual support and modern design.',
      ar: 'حضور رقمي متكامل لمكتب محاماة رائد، مع دعم ثنائي اللغة وتصميم عصري.',
    },
    href: '/projects/alkhunaizan',
    metrics: [
      { en: '300% traffic increase', ar: 'زيادة الزيارات بنسبة ٣٠٠٪' },
      { en: 'Bilingual platform', ar: 'منصة ثنائية اللغة' },
      { en: 'Mobile-first design', ar: 'تصميم يركز على الهاتف' },
    ],
  },
  {
    title: 'HAB Constructions',
    category: { en: 'Branding & Web', ar: 'الهوية والمواقع' },
    description: {
      en: 'Brand identity and a corporate website for a major construction company.',
      ar: 'هوية علامة تجارية وموقع مؤسسي لشركة إنشاءات كبرى.',
    },
    href: '/projects/hab-constructions',
    metrics: [
      { en: 'Full rebrand', ar: 'تجديد متكامل للهوية' },
      { en: 'Lead generation', ar: 'استقطاب العملاء' },
      { en: 'Portfolio showcase', ar: 'عرض المشاريع' },
    ],
  },
  {
    title: 'Maazen El Haram',
    category: { en: 'E-commerce', ar: 'التجارة الإلكترونية' },
    description: {
      en: 'An e-commerce platform with a custom product catalog and WhatsApp integration.',
      ar: 'منصة تجارة إلكترونية بكتالوج منتجات مخصص وتكامل مع واتساب.',
    },
    href: '/projects/maazen-el-haram',
    metrics: [
      { en: '500+ products', ar: 'أكثر من ٥٠٠ منتج' },
      { en: 'WhatsApp orders', ar: 'طلبات عبر واتساب' },
      { en: 'Arabic RTL support', ar: 'دعم العربية والاتجاه من اليمين لليسار' },
    ],
  },
  {
    title: 'Kareem Hafez Portfolio',
    category: { en: 'Portfolio', ar: 'معرض الأعمال' },
    description: {
      en: 'A creative portfolio website presenting professional work and achievements.',
      ar: 'موقع إبداعي لعرض الأعمال والإنجازات المهنية.',
    },
    href: '/projects/kareem-hafez',
    metrics: [
      { en: 'Interactive gallery', ar: 'معرض تفاعلي' },
      { en: 'Fast performance', ar: 'أداء سريع' },
      { en: 'SEO optimized', ar: 'محسّن لمحركات البحث' },
    ],
  },
]

const industries = [
  {
    name: { en: 'Legal & Professional Services', ar: 'الخدمات القانونية والمهنية' },
    description: {
      en: 'Bilingual websites, client portals, and brand identity for law firms and consultancies.',
      ar: 'مواقع ثنائية اللغة وبوابات للعملاء وهويات بصرية لمكاتب المحاماة والاستشارات.',
    },
    icon: '⚖️',
  },
  {
    name: { en: 'Construction & Real Estate', ar: 'الإنشاءات والعقارات' },
    description: {
      en: 'Project showcases, lead-generation platforms, and corporate branding.',
      ar: 'معارض للمشاريع ومنصات لاستقطاب العملاء وهويات مؤسسية.',
    },
    icon: '🏗️',
  },
  {
    name: { en: 'E-commerce & Retail', ar: 'التجارة الإلكترونية والتجزئة' },
    description: {
      en: 'Online stores, product catalogs, WhatsApp integration, and payment solutions.',
      ar: 'متاجر إلكترونية وكتالوجات منتجات وتكامل مع واتساب وحلول دفع.',
    },
    icon: '🛒',
  },
  {
    name: { en: 'Technology & IT', ar: 'التقنية وتقنية المعلومات' },
    description: {
      en: 'SaaS platforms, technology marketplaces, and developer-focused products.',
      ar: 'منصات البرمجيات كخدمة وأسواق تقنية ومنتجات موجهة للمطورين.',
    },
    icon: '💻',
  },
  {
    name: { en: 'Healthcare', ar: 'الرعاية الصحية' },
    description: {
      en: 'Patient portals, appointment systems, and privacy-conscious design.',
      ar: 'بوابات للمرضى وأنظمة للمواعيد وتصميم يراعي خصوصية البيانات.',
    },
    icon: '🏥',
  },
  {
    name: { en: 'Education', ar: 'التعليم' },
    description: {
      en: 'Learning management systems, course platforms, and educational content.',
      ar: 'أنظمة لإدارة التعلم ومنصات للدورات ومحتوى تعليمي.',
    },
    icon: '📚',
  },
  {
    name: { en: 'Creative & Media', ar: 'الإبداع والإعلام' },
    description: {
      en: 'Portfolio websites, content platforms, and visual storytelling.',
      ar: 'مواقع لمعارض الأعمال ومنصات للمحتوى وسرد بصري للقصص.',
    },
    icon: '🎨',
  },
  {
    name: { en: 'Finance & Fintech', ar: 'التمويل والتقنية المالية' },
    description: {
      en: 'Secure dashboards, financial tools, and compliance-ready interfaces.',
      ar: 'لوحات معلومات آمنة وأدوات مالية وواجهات تراعي متطلبات الامتثال.',
    },
    icon: '💰',
  },
]

const portfolioItems = [
  { title: 'Alkhunaizan Law Firm', category: { en: 'Web Design', ar: 'تصميم مواقع' }, image: '/assets/img/alkunaizan/portfolio-details-1.jpg', href: '/projects/alkhunaizan' },
  { title: 'HAB Constructions', category: { en: 'Corporate', ar: 'مؤسسي' }, image: '/assets/img/hab en/Screenshot 2025-09-18 190357.png', href: '/projects/hab-constructions' },
  { title: 'Maazen El Haram', category: { en: 'E-commerce', ar: 'التجارة الإلكترونية' }, image: '/assets/img/maazen en/Screenshot 2025-10-05 015252.png', href: '/projects/maazen-el-haram' },
  { title: 'Kareem Hafez', category: { en: 'Portfolio', ar: 'معرض الأعمال' }, image: '/assets/img/kareem hafez/photo_2023-10-30_01-16-39.jpg', href: '/projects/kareem-hafez' },
  { title: 'Brand Identity - Baker', category: { en: 'Branding', ar: 'الهوية البصرية' }, image: '/assets/img/design/random logo/BAKER V1.jpg', href: '/projects' },
  { title: 'UI/UX Planning', category: { en: 'Design', ar: 'التصميم' }, image: '/assets/img/design/UI&UX plan 01 (ps).jpg', href: '/projects' },
]

const team = [
  {
    name: 'Fayez',
    nameAr: 'فايز',
    role: { en: 'Founder & Lead Developer', ar: 'المؤسس والمطور الرئيسي' },
    bio: {
      en: 'Full-stack architect specializing in Next.js, React, and Three.js experiences.',
      ar: 'مهندس برمجيات متكامل متخصص في تجارب Next.js وReact وThree.js.',
    },
    image: '/assets/img/MY LOGO 002.png',
  },
  {
    name: 'Design Lead',
    nameAr: 'مسؤول التصميم',
    role: { en: 'Creative Director', ar: 'المدير الإبداعي' },
    bio: {
      en: 'Crafting premium UI/UX with a focus on brand identity and user experience.',
      ar: 'تصميم تجارب وواجهات استخدام متميزة مع التركيز على الهوية وتجربة المستخدم.',
    },
    image: '/assets/img/new logo latest.png',
  },
  {
    name: 'Dev Team',
    nameAr: 'فريق التطوير',
    role: { en: 'Engineering', ar: 'الفريق الهندسي' },
    bio: {
      en: 'Building scalable, performant applications with modern web technologies.',
      ar: 'بناء تطبيقات قابلة للتوسع وعالية الأداء باستخدام تقنيات الويب الحديثة.',
    },
    image: '/assets/img/5451.png',
  },
]

const privacySections = [
  {
    title: { en: 'Information We Collect', ar: 'المعلومات التي نجمعها' },
    body: {
      en: 'We collect information you provide directly, such as your name, email, and message when you contact us or subscribe to our newsletter. We also collect usage data through analytics to improve our services.',
      ar: 'نجمع المعلومات التي تقدمها مباشرة، مثل الاسم والبريد الإلكتروني ومحتوى الرسالة عند التواصل معنا أو الاشتراك في نشرتنا البريدية. كما نجمع بيانات الاستخدام عبر أدوات التحليل لتحسين خدماتنا.',
    },
  },
  {
    title: { en: 'How We Use Your Information', ar: 'كيفية استخدام معلوماتك' },
    body: {
      en: 'We use your information to respond to inquiries, provide services, send updates you have opted into, and improve your website experience. We do not sell your personal data to third parties.',
      ar: 'نستخدم معلوماتك للرد على الاستفسارات وتقديم الخدمات وإرسال التحديثات التي اخترت تلقيها وتحسين تجربة استخدام الموقع. لا نبيع بياناتك الشخصية لأطراف ثالثة.',
    },
  },
  {
    title: { en: 'Data Security', ar: 'أمان البيانات' },
    body: {
      en: 'We implement appropriate security measures to protect your personal information. However, no method of transmission over the Internet is completely secure.',
      ar: 'نتخذ تدابير أمنية مناسبة لحماية معلوماتك الشخصية. ومع ذلك، لا توجد وسيلة نقل عبر الإنترنت آمنة بالكامل.',
    },
  },
  {
    title: { en: 'Cookies', ar: 'ملفات تعريف الارتباط' },
    body: {
      en: 'We use cookies and similar technologies to enhance your browsing experience, analyze site traffic, and understand where our visitors come from.',
      ar: 'نستخدم ملفات تعريف الارتباط وتقنيات مشابهة لتحسين تجربة التصفح وتحليل زيارات الموقع وفهم مصادر زوارنا.',
    },
  },
]

const termsSections = [
  {
    title: { en: 'Acceptance of Terms', ar: 'الموافقة على الشروط' },
    body: {
      en: 'By accessing and using the INFOGRA website and services, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.',
      ar: 'باستخدامك موقع INFOGRA وخدماته، فإنك توافق على الالتزام بشروط الخدمة هذه. إذا لم توافق عليها، يرجى عدم استخدام خدماتنا.',
    },
  },
  {
    title: { en: 'Services', ar: 'الخدمات' },
    body: {
      en: 'INFOGRA provides web design, development, digital marketing, and technology products. Service details, timelines, and pricing are agreed upon in individual project contracts.',
      ar: 'تقدم INFOGRA خدمات تصميم المواقع وتطويرها والتسويق الرقمي والمنتجات التقنية. يتم الاتفاق على تفاصيل كل خدمة ومدتها وأسعارها ضمن عقد المشروع المعني.',
    },
  },
  {
    title: { en: 'Store & Products', ar: 'المتجر والمنتجات' },
    body: {
      en: 'Product prices are displayed in Egyptian Pounds (EGP). Availability and pricing may change. Purchases are initiated through a WhatsApp inquiry and confirmed individually.',
      ar: 'تُعرض أسعار المنتجات بالجنيه المصري. قد يتغير التوفر أو السعر. تبدأ عمليات الشراء باستفسار عبر واتساب ويتم تأكيد كل طلب بشكل منفصل.',
    },
  },
  {
    title: { en: 'Intellectual Property', ar: 'الملكية الفكرية' },
    body: {
      en: 'Unless otherwise stated, all content on this website—including designs, code, text, and graphics—is the property of INFOGRA. Unauthorized reproduction is prohibited.',
      ar: 'ما لم يُذكر خلاف ذلك، فإن جميع محتويات هذا الموقع، بما فيها التصاميم والبرمجيات والنصوص والرسومات، ملك لـINFOGRA. يُحظر نسخها دون إذن.',
    },
  },
  {
    title: { en: 'Limitation of Liability', ar: 'حدود المسؤولية' },
    body: {
      en: 'INFOGRA is not liable for indirect, incidental, or consequential damages arising from the use of our website or services.',
      ar: 'لا تتحمل INFOGRA مسؤولية الأضرار غير المباشرة أو العرضية أو التبعية الناتجة عن استخدام الموقع أو الخدمات.',
    },
  },
]

function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="relative px-6 pb-16 pt-32 md:px-8">
      <div className="container mx-auto max-w-5xl text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent-primary">{eyebrow}</p>
        <h1 className="mb-6 text-h2-sm font-bold text-text-primary md:text-h1-sm">{title}</h1>
        <p className="mx-auto max-w-3xl text-body-lg text-text-secondary">{description}</p>
      </div>
    </section>
  )
}

export default function LocalizedPublicPage({ page }: { page: PublicPage }) {
  const { locale } = useLanguage()
  const ar = locale === 'ar'
  const text = (value: { en: string; ar: string }) => (ar ? value.ar : value.en)
  const direction = ar ? 'rtl' : 'ltr'

  if (page === 'case-studies') {
    return (
      <main lang={locale} dir={direction} className="min-h-screen bg-background-primary">
        <PageHeader
          eyebrow={ar ? 'أعمالنا' : 'Our Work'}
          title={ar ? 'دراسات الحالة' : 'Case Studies'}
          description={ar
            ? 'نتائج حقيقية من مشاريع حقيقية. اكتشف كيف نساعد الشركات على تطوير حضورها الرقمي.'
            : 'Real results from real projects. See how we help businesses transform their digital presence.'}
        />
        <section className="px-6 py-16 md:px-8">
          <div className="container mx-auto max-w-6xl space-y-8">
            {caseStudies.map((study) => (
              <article key={study.title} className="card-premium rounded-2xl p-8 md:p-10">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="flex-1">
                    <span className="text-small font-semibold text-accent-primary">{text(study.category)}</span>
                    <h2 className="mb-3 mt-2 text-h3 font-bold text-text-primary">{study.title}</h2>
                    <p className="mb-4 text-body text-text-secondary">{text(study.description)}</p>
                    <div className="flex flex-wrap gap-3">
                      {study.metrics.map((metric) => (
                        <span key={metric.en} className="glass rounded-full px-3 py-1 text-caption text-text-secondary">
                          {text(metric)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Button asChild variant="outline">
                    <Link href={study.href}>
                      {ar ? 'عرض المشروع' : 'View Project'}
                      <ArrowRight className={`ms-2 h-4 w-4 ${ar ? 'rotate-180' : ''}`} />
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    )
  }

  if (page === 'industries') {
    return (
      <main lang={locale} dir={direction} className="min-h-screen bg-background-primary">
        <PageHeader
          eyebrow={ar ? 'القطاعات التي نخدمها' : 'Sectors We Serve'}
          title={ar ? 'القطاعات' : 'Industries'}
          description={ar
            ? 'حلول رقمية مصممة لكل قطاع، ترتكز على فهم عميق لاحتياجاته.'
            : 'Tailored digital solutions for every industry, built with deep sector expertise.'}
        />
        <section className="px-6 py-16 md:px-8">
          <div className="container mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
            {industries.map((industry) => (
              <article key={industry.name.en} className="card-premium rounded-2xl p-8">
                <span className="mb-4 block text-3xl">{industry.icon}</span>
                <h2 className="mb-3 text-h4 font-bold text-text-primary">{text(industry.name)}</h2>
                <p className="text-body text-text-secondary">{text(industry.description)}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    )
  }

  if (page === 'portfolio') {
    return (
      <main lang={locale} dir={direction} className="min-h-screen bg-background-primary">
        <PageHeader
          eyebrow={ar ? 'أعمال إبداعية' : 'Creative Work'}
          title={ar ? 'معرض الأعمال' : 'Portfolio'}
          description={ar
            ? 'مجموعة مختارة من أفضل أعمالنا في التصميم والتطوير.'
            : 'A curated collection of our finest design and development work.'}
        />
        <section className="px-6 py-16 md:px-8">
          <div className="container mx-auto grid max-w-7xl gap-8 md:grid-cols-2 lg:grid-cols-3">
            {portfolioItems.map((item) => (
              <Link key={item.title} href={item.href} className="group card-premium overflow-hidden rounded-2xl">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="p-6">
                  <span className="text-caption text-accent-primary">{text(item.category)}</span>
                  <h2 className="mt-1 text-h4 font-semibold text-text-primary transition-colors group-hover:text-accent-primary">
                    {item.title}
                  </h2>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="px-6 py-16 text-center">
          <Button asChild variant="premium" size="lg">
            <Link href="/projects">
              {ar ? 'عرض جميع المشاريع' : 'View All Projects'}
              <ArrowRight className={`ms-2 h-5 w-5 ${ar ? 'rotate-180' : ''}`} />
            </Link>
          </Button>
        </section>
      </main>
    )
  }

  if (page === 'privacy-policy') {
    return (
      <main lang={locale} dir={direction} className="min-h-screen bg-background-primary">
        <section className="relative px-6 pb-16 pt-32 md:px-8">
          <div className="container mx-auto max-w-3xl">
            <h1 className="mb-6 text-h2-sm font-bold text-text-primary md:text-h1-sm">
              {ar ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </h1>
            <p className="mb-12 text-small text-text-tertiary">
              {ar ? 'آخر تحديث: يوليو 2026' : 'Last updated: July 2026'}
            </p>
            <div className="prose prose-invert max-w-none space-y-8 text-body text-text-secondary">
              {privacySections.map((section) => (
                <section key={section.title.en}>
                  <h2 className="mb-3 text-h4 font-semibold text-text-primary">{text(section.title)}</h2>
                  <p>{text(section.body)}</p>
                </section>
              ))}
              <section>
                <h2 className="mb-3 text-h4 font-semibold text-text-primary">{ar ? 'تواصل معنا' : 'Contact Us'}</h2>
                <p>
                  {ar ? 'للاستفسارات المتعلقة بالخصوصية، راسلنا على ' : 'For privacy-related questions, contact us at '}
                  <a href="mailto:infograofficial1@gmail.com" dir="ltr" className="text-accent-primary [overflow-wrap:anywhere] hover:underline">
                    infograofficial1@gmail.com
                  </a>.
                </p>
              </section>
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (page === 'team') {
    return (
      <main lang={locale} dir={direction} className="min-h-screen bg-background-primary">
        <PageHeader
          eyebrow={ar ? 'الأشخاص وراء العمل' : 'The People'}
          title={ar ? 'فريقنا' : 'Our Team'}
          description={ar
            ? 'مبدعون ومطورون ومصممون يجمعهم طموح مشترك لتقديم تجارب رقمية متميزة.'
            : 'Passionate creators, developers, and designers united by a shared vision of digital excellence.'}
        />
        <section className="px-6 py-16 md:px-8">
          <div className="container mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            {team.map((member) => (
              <article key={member.name} className="card-premium overflow-hidden rounded-2xl text-center">
                <div className="relative aspect-square bg-background-tertiary">
                  <Image
                    src={member.image}
                    alt={ar ? member.nameAr : member.name}
                    fill
                    className="object-contain p-8"
                    sizes="300px"
                  />
                </div>
                <div className="p-6">
                  <h2 className="text-h4 font-bold text-text-primary">{ar ? member.nameAr : member.name}</h2>
                  <p className="mb-3 text-small text-accent-primary">{text(member.role)}</p>
                  <p className="text-body-sm text-text-secondary">{text(member.bio)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    )
  }

  return (
    <main lang={locale} dir={direction} className="min-h-screen bg-background-primary">
      <section className="relative px-6 pb-16 pt-32 md:px-8">
        <div className="container mx-auto max-w-3xl">
          <h1 className="mb-6 text-h2-sm font-bold text-text-primary md:text-h1-sm">
            {ar ? 'شروط الخدمة' : 'Terms of Service'}
          </h1>
          <p className="mb-12 text-small text-text-tertiary">
            {ar ? 'آخر تحديث: يوليو 2026' : 'Last updated: July 2026'}
          </p>
          <div className="space-y-8 text-body text-text-secondary">
            {termsSections.map((section) => (
              <section key={section.title.en}>
                <h2 className="mb-3 text-h4 font-semibold text-text-primary">{text(section.title)}</h2>
                <p>{text(section.body)}</p>
              </section>
            ))}
            <section>
              <h2 className="mb-3 text-h4 font-semibold text-text-primary">{ar ? 'التواصل' : 'Contact'}</h2>
              <p>
                {ar ? 'هل لديك استفسار حول هذه الشروط؟ تواصل معنا عبر ' : 'Questions about these terms? Contact us at '}
                <a href="mailto:infograofficial1@gmail.com" dir="ltr" className="text-accent-primary [overflow-wrap:anywhere] hover:underline">
                  infograofficial1@gmail.com
                </a>.
              </p>
            </section>
          </div>
        </div>
      </section>
    </main>
  )
}
