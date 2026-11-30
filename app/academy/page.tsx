'use client'

import { motion } from 'framer-motion'
import { useScrollTrigger } from '@/hooks/useScrollTrigger'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  GraduationCap, Code, Palette, PenTool, MonitorSmartphone, Rocket,
  Briefcase, Award, Users, Clock, Infinity as InfinityIcon, MessageCircle,
  CheckCircle, ArrowLeft, ArrowRight, Sparkles, TrendingUp, Laptop,
  Trophy, Globe, MapPin, GraduationCap as GradCap,
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import { siteConfig } from '@/lib/navigation'

const WHATSAPP = siteConfig.whatsapp

const courses = [
  {
    id: 'web-development',
    icon: Code,
    gradient: 'from-blue-500 to-cyan-500',
    price: 499,
    priceEn: 'EGP 499',
    title: 'Web Development',
    titleAr: 'تطوير المواقع',
    tagline: 'From zero to your first real website — and your first paying client.',
    taglineAr: 'من الصفر لأول موقع حقيقي — وأول عميل يدفع لك.',
    description: 'Learn the exact stack professional agencies use — HTML, CSS, JavaScript, and modern frameworks — through hands-on projects you build yourself, not slides you memorize.',
    descriptionAr: 'تعلّم نفس التقنيات اللي تستخدمها شركات البرمجة محترفة — HTML و CSS و JavaScript وأحدث الفريم ورك — من خلال مشاريع عملية تبنيها بنفسك، مش شرائح بتحفظها.',
    outcomes: [
      'Build responsive websites from scratch',
      'Master HTML, CSS, JavaScript & modern frameworks',
      'Deploy live sites to the internet',
      'Understand how real companies build web apps',
      'Start freelancing or land junior dev jobs',
    ],
    outcomesAr: [
      'ابني مواقع متجاوبة من الصفر',
      'أتقن HTML و CSS و JavaScript وأحدث الفريم ورك',
      'انشر مواقع حية على الإنترنت',
      'افهم إزاي الشركات بتبني تطبيقات الويب',
      'ابدأ الشغل الحر أو احصل على أول وظيفة junior developer',
    ],
  },
  {
    id: 'graphic-design',
    icon: Palette,
    gradient: 'from-purple-500 to-pink-500',
    price: 399,
    priceEn: 'EGP 399',
    title: 'Graphic Design',
    titleAr: 'التصميم الجرافيكي',
    tagline: 'Turn ideas into visuals people stop scrolling for.',
    taglineAr: 'حوّل أفكارك لتصاميم الناس بتقف عندها.',
    description: 'Master the tools and eye of a professional designer — posters, social media creatives, branding, and print — with real briefs and feedback that sharpens your taste.',
    descriptionAr: 'أتقن أدوات ونظر المصمم المحترف — بوسترات، محتوى سوشيال ميديا، براندينج، ومطبوعات — عبر بريفات حقيقية وتقييم بيرفع مستواك يوم بيوم.',
    outcomes: [
      'Design posters, banners & social media content',
      'Learn industry-standard tools step by step',
      'Build a portfolio that wins clients',
      'Understand color, typography & composition',
      'Sell design services online or join an agency',
    ],
    outcomesAr: [
      'صمم بوسترات وبنرات ومحتوى سوشيال ميديا',
      'تعلّم أدوات المجال خطوة بخطوة',
      'ابني بورتفوليو يكسبك عملاء',
      'افهم الألوان والخطوط والتكوين البصري',
      'بِع خدمات تصميم أونلاين أو اشتغل في وكالة',
    ],
  },
  {
    id: 'ui-ux',
    icon: PenTool,
    gradient: 'from-emerald-500 to-teal-500',
    price: 449,
    priceEn: 'EGP 449',
    title: 'UI/UX Design',
    titleAr: 'تصميم UI/UX',
    tagline: 'Design apps and websites people actually love to use.',
    taglineAr: 'صمّم تطبيقات ومواقع الناس بتحب تستخدمها فعلاً.',
    description: 'The fastest-growing skill in tech. Learn user research, wireframing, prototyping, and design systems — the exact process companies like ours use to ship products.',
    descriptionAr: 'أسرع مهارة نمو في مجال التقنية. تعلّم أبحاث المستخدم، الواجهات الأولية، النماذج التفاعلية، وأنظمة التصميم — نفس العملية اللي بنستخدمها في INFOGRA لإطلاق منتجات.',
    outcomes: [
      'Design app & web interfaces users love',
      'Learn Figma & industry-standard workflows',
      'Run user research and usability testing',
      'Build a UX case-study portfolio',
      'Qualify for junior UI/UX roles worldwide',
    ],
    outcomesAr: [
      'صمّم واجهات تطبيقات ومواقع يعشقها المستخدمون',
      'تعلّم Figma وسير العمل الاحترافي',
      'نفّذ أبحاث مستخدمين واختبارات سهولة الاستخدام',
      'ابني بورتفوليو دراسات UX حقيقية',
      'أهلّ نفسك لوظائف junior UI/UX حول العالم',
    ],
  },
]

const perks = [
  { icon: Award, en: 'Certificate of completion', ar: 'شهادة إتمام معتمدة' },
  { icon: Users, en: 'Mentorship from working professionals', ar: 'إرشاد من خبراء شغالين فعلاً' },
  { icon: Clock, en: 'Learn at your own pace, anywhere', ar: 'اتعلم بالسرعة اللي تناسبك، من أي مكان' },
  { icon: InfinityIcon, en: 'Lifetime access to course materials', ar: 'وصول مدى الحياة لمحتوى الدورة' },
  { icon: Laptop, en: 'Practical projects, not theory only', ar: 'مشاريع عملية مش نظريات بس' },
  { icon: TrendingUp, en: 'Career guidance & portfolio review', ar: 'توجيه مهني ومراجعة بورتفوليو' },
]

const instructors = [
  {
    name: 'Eng. Omar Farahat',
    nameAr: 'م. عمر فرحات',
    role: 'Founder, UI/UX Committee · Engineer',
    roleAr: 'مؤسس لجنة UI/UX · مهندس',
    bio: 'Founder of the UI/UX committee who has mentored students from their first design to shipped products used by real companies.',
    bioAr: 'مؤسس لجنة UI/UX الذي أرشد طلاباً من أول تصميم لهم حتى منتجات حقيقية تستخدمها شركات فعلية.',
    image: '/assets/img/instructors/instructor-1.png',
    featured: true,
  },
  {
    name: 'Web Development Instructor',
    nameAr: 'مدرب تطوير المواقع',
    role: 'Frontend Engineer',
    roleAr: 'مهندس واجهات أمامية',
    bio: 'Industry engineer teaching the exact stack agencies use — hands-on, project-first, no boring theory.',
    bioAr: 'مهندس من المجال بيعلّم نفس التقنيات اللي بيستخدمها المحترفين — تطبيق مباشر ومشاريع حقيقية.',
    image: '/assets/img/instructors/instructor-3.jpg',
    featured: false,
  },
  {
    name: 'Graphic Design Instructor',
    nameAr: 'مدربة التصميم الجرافيكي',
    role: 'Brand & Visual Designer',
    roleAr: 'مصممة براند وهويات بصرية',
    bio: 'Designer with real client work who teaches composition, typography, and the tools professionals use daily.',
    bioAr: 'مصممة عندها شغلاء حقيقيين بتعلّم التكوين والخطوط والأدوات اللي بيستخدمها المحترفين يومياً.',
    image: '/assets/img/instructors/instructor-4.jpg',
    featured: false,
  },
  {
    name: 'UI/UX Instructor',
    nameAr: 'مدرب UI/UX',
    role: 'Product Designer',
    roleAr: 'مصمم منتجات',
    bio: 'Product designer guiding students through research, wireframing, and prototyping like real product teams do.',
    bioAr: 'مصمم منتجات بيمشي مع الطلبة في أبحاث المستخدم والواجهات الأولية والنماذج التفاعلية زي فرق العمل الحقيقية.',
    image: '/assets/img/instructors/instructor-2.png',
    featured: false,
  },
]

const successStories = [
  { name: 'Student Story 1', nameAr: 'قصة طالب ١', country: 'Canada', countryAr: 'كندا', quote: 'The course gave me the foundation I needed — I am now working remotely for a company abroad.', image: '/assets/img/instructors/student-1.jpg' },
  { name: 'Student Story 2', nameAr: 'قصة طالب ٢', country: 'UAE', countryAr: 'الإمارات', quote: 'From zero to hired — the practical projects in the course became my portfolio.', image: '/assets/img/instructors/student-2.jpg' },
  { name: 'Student Story 3', nameAr: 'قصة طالب ٣', country: 'Saudi Arabia', countryAr: 'السعودية', quote: 'Best decision I made — real skills, real mentors, real results.', image: '/assets/img/instructors/student-3.jpg' },
]

const enrollLink = (courseTitle: string, price: number, isAr: boolean) => {
  const msg = isAr
    ? `مرحبًا، أريد الالتحاق بدورة "${courseTitle}" في أكاديمية INFOGRA — السعر ${price} جنيه.`
    : `Hello, I want to enroll in the "${courseTitle}" course at INFOGRA Academy — price is EGP ${price}.`
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`
}

const bundleLink = (isAr: boolean) => {
  const msg = isAr
    ? 'مرحبًا، أريد الالتحاق بالباقات الثلاث في أكاديمية INFOGRA (تطوير مواقع + تصميم جرافيكي + UI/UX) — الباقة الكاملة بـ 999 جنيه.'
    : 'Hello, I want to enroll in all three INFOGRA Academy courses (Web Dev + Graphic Design + UI/UX) — full bundle EGP 999.'
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`
}

export default function AcademyPage() {
  const { locale, isRTL } = useLanguage()
  const isAr = locale === 'ar'
  const { elementRef, hasBeenVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })

  return (
    <main className="min-h-screen bg-[#02040f] text-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-40 h-72 w-72 rounded-full bg-purple-600/15 blur-3xl" />
        <div className="container relative mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              {isAr ? 'أكاديمية INFOGRA — التعليم الذي يبني مستقبلك' : 'INFOGRA Academy — Education That Builds Your Future'}
            </div>
            <h1 className="mx-auto mb-6 max-w-4xl text-4xl font-black leading-tight md:text-6xl">
              {isAr ? (
                <>اتعلم مهارة بتغير حياتك. <span className="bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">بأقل سعر في السوق.</span></>
              ) : (
                <>Learn a skill that changes your life. <span className="bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">At the lowest price in the market.</span></>
              )}
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-lg leading-8 text-slate-300 md:text-xl">
              {isAr
                ? 'أكاديمية INFOGRA مش مجرد دورات أونلاين — دي بوابتك لعالم الشغل الحر والوظائف التقنية. دورات عملية بإرشاد خبراء، بورتفوليو حقيقي، وشهادة إتمام. لأننا شركة شغالة في المجال، مش مجرد منصة بتبيع كورسات.'
                : 'INFOGRA Academy is not just online courses — it is your gateway to freelancing and tech careers. Practical courses mentored by working professionals, a real portfolio, and a completion certificate. Because we are an actual tech company, not just a course-selling platform.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" className="h-13 rounded-xl bg-cyan-300 px-8 text-base font-bold text-slate-950 hover:bg-cyan-200">
                <a href="#courses">
                  <Rocket className="mr-2 h-5 w-5" aria-hidden="true" />
                  {isAr ? 'اختار دورتك وابدأ' : 'Pick your course & start'}
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-xl border-white/15 px-8 text-base text-white hover:bg-white/10">
                <Link href="/contact">{isAr ? 'كلمنا على واتساب' : 'Chat with us on WhatsApp'}</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-slate-400">
              {isAr ? 'الأسعار بالجنيه المصري · دفع عبر واتساب · مساحات محدودة لكل دفعة' : 'Prices in EGP · Enroll via WhatsApp · Limited spots per batch'}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why enroll */}
      <section className="border-y border-white/5 bg-white/[0.02] py-16">
        <div className="container mx-auto px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {isAr ? 'ليه تختار INFOGRA Academy؟' : 'Why choose INFOGRA Academy?'}
            </h2>
            <p className="text-slate-400">
              {isAr
                ? 'إحنا مش بنبيع كلام — إحنا بنبيع نتيجة. دي الأسباب اللي بتخلي آلاف المتعلمين بيفضلوا يكملوا معانا.'
                : 'We do not sell promises — we sell results. These are the reasons learners keep coming back.'}
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {perks.map((perk, i) => (
              <motion.div
                key={perk.en}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
              >
                <Card className="h-full border-white/10 bg-white/[0.03]">
                  <CardContent className="flex items-start gap-4 p-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                      <perk.icon className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                    </div>
                    <p className="font-semibold text-slate-200">{isAr ? perk.ar : perk.en}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="courses" ref={elementRef} className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-4 py-2 text-sm font-semibold text-blue-200">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {isAr ? 'الدورات المتاحة' : 'Available Courses'}
            </div>
            <h2 className="mb-4 text-3xl font-bold md:text-5xl">
              {isAr ? 'اختار المسار اللي يناسبك' : 'Choose the path that fits you'}
            </h2>
            <p className="text-slate-400">
              {isAr
                ? 'ثلاث دورات. ثلاث مهارات بتفتح أبواب الشغل الحر والوظائف. أسعارنا هي الأقل في السوق — لأن هدفنا إنك تتعلم فعلاً مش إنك تدفع كتير.'
                : 'Three courses. Three skills that open freelancing and job doors. Our prices are the lowest in the market — because our goal is that you actually learn, not that you pay a lot.'}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {courses.map((course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 28 }}
                animate={hasBeenVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.12, duration: 0.6 }}
                className="flex"
              >
                <Card className="flex w-full flex-col border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent">
                  <CardContent className="flex h-full flex-col p-7">
                    <div className="mb-5 flex items-center justify-between">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${course.gradient}`}>
                        <course.icon className="h-7 w-7 text-white" aria-hidden="true" />
                      </div>
                      <div className="text-left">
                        <div className="text-3xl font-black text-white">{course.priceEn}</div>
                        <div className="text-xs text-emerald-300">{isAr ? 'أقل سعر في السوق' : 'Lowest in market'}</div>
                      </div>
                    </div>
                    <h3 className="mb-1 text-2xl font-bold">{isAr ? course.titleAr : course.title}</h3>
                    <p className={`mb-4 text-sm font-medium text-cyan-300 ${isRTL ? 'text-right' : ''}`}>
                      {isAr ? course.taglineAr : course.tagline}
                    </p>
                    <p className="mb-6 text-sm leading-7 text-slate-400">
                      {isAr ? course.descriptionAr : course.description}
                    </p>
                    <ul className="mb-8 flex-1 space-y-2.5">
                      {(isAr ? course.outcomesAr : course.outcomes).map((outcome) => (
                        <li key={outcome} className="flex items-start gap-2.5 text-sm text-slate-300">
                          <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-white hover:opacity-90">
                      <a
                        href={enrollLink(isAr ? course.titleAr : course.title, course.price, isAr)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className={`h-5 w-5 ${isRTL ? 'ml-2' : 'mr-2'}`} aria-hidden="true" />
                        {isAr ? `سجّل بـ ${course.price} جنيه` : `Enroll — EGP ${course.price}`}
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Bundle */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-14"
          >
            <Card className="relative overflow-hidden border-2 border-emerald-400/30 bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-purple-500/10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl" />
              <CardContent className="relative flex flex-col items-center gap-6 p-8 text-center md:flex-row md:justify-between md:text-left">
                <div className={`max-w-xl ${isRTL ? 'md:text-right' : ''}`}>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-1.5 text-sm font-bold text-emerald-300">
                    <MonitorSmartphone className="h-4 w-4" aria-hidden="true" />
                    {isAr ? 'عرض خاص — الباقة الكاملة' : 'Special offer — Full bundle'}
                  </div>
                  <h3 className="mb-2 text-2xl font-black">
                    {isAr ? 'التلات دورات مع بعض — 999 جنيه بس' : 'All three courses together — just EGP 999'}
                  </h3>
                  <p className="text-slate-300">
                    {isAr
                      ? 'بدل ما تدفع 1,347 جنيه لوحدك، خُد التلاتة بـ 999 جنيه — وفّر 348 جنيه وابدأ رحلتك في Tech والـ Design مع بعض. الباقة دي أرخص عرض هتلاقيه في أي مكان.'
                      : 'Instead of paying EGP 1,347 separately, get all three for EGP 999 — save EGP 348 and start your journey across Tech and Design together. This is the cheapest offer you will find anywhere.'}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-center gap-3">
                  <div className="text-4xl font-black text-white">
                    <span className="text-emerald-300">999</span> <span className="text-lg text-slate-400">EGP</span>
                  </div>
                  <Button asChild size="lg" className="h-12 rounded-xl bg-emerald-400 px-8 font-bold text-slate-950 hover:bg-emerald-300">
                    <a href={bundleLink(isAr)} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="mr-2 h-5 w-5" aria-hidden="true" />
                      {isAr ? 'احجز مكانك' : 'Reserve your spot'}
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Instructors */}
      <section className="border-y border-white/5 bg-white/[0.02] py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-purple-300/10 px-4 py-2 text-sm font-semibold text-purple-200">
              <Users className="h-4 w-4" aria-hidden="true" />
              {isAr ? 'مدربونا' : 'Our Instructors'}
            </div>
            <h2 className="mb-4 text-3xl font-bold md:text-5xl">
              {isAr ? 'اتعلم من ناس بتصنع فعلاً' : 'Learn from people who actually build'}
            </h2>
            <p className="text-slate-400">
              {isAr
                ? 'مش مجرد نظريين — مدربونا مهندسين ومصممين شغالين في المجال وعايشين نفس سوق الشغل اللي هتدخل عليه.'
                : 'Not just theorists — our instructors are engineers and designers working in the field, living the same job market you are about to enter.'}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {instructors.map((instructor, i) => (
              <motion.div
                key={instructor.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className={`overflow-hidden rounded-2xl border bg-white/[0.03] ${instructor.featured ? 'border-cyan-300/30 sm:col-span-2 lg:col-span-1' : 'border-white/10'}`}
              >
                <div className={`relative ${instructor.featured ? 'h-56' : 'h-44'} w-full`}>
                  <Image
                    src={instructor.image}
                    alt={isAr ? instructor.nameAr : instructor.name}
                    fill
                    className="object-cover"
                    sizes={instructor.featured ? '(max-width: 768px) 100vw, 25vw' : '(max-width: 768px) 50vw, 25vw'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#02040f] via-transparent to-transparent" />
                  {instructor.featured ? (
                    <div className="absolute left-3 top-3 rounded-full bg-cyan-300 px-3 py-1 text-xs font-black text-slate-950">
                      {isAr ? 'مميز' : 'Featured'}
                    </div>
                  ) : null}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-white">{isAr ? instructor.nameAr : instructor.name}</h3>
                  <p className="mb-2 text-xs font-semibold text-cyan-300">{isAr ? instructor.roleAr : instructor.role}</p>
                  <p className="text-sm leading-6 text-slate-400">{isAr ? instructor.bioAr : instructor.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Awards & recognition */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto px-6">
          <div className="relative overflow-hidden rounded-[2rem] border border-amber-300/20 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-yellow-500/10 p-8 md:p-14">
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" />
            <div className="relative flex flex-col items-center gap-8 text-center md:flex-row md:text-left" dir={isRTL ? 'rtl' : 'ltr'}>
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/30">
                <Trophy className="h-12 w-12 text-white" aria-hidden="true" />
              </div>
              <div className="max-w-2xl">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-1.5 text-xs font-bold text-amber-200">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {isAr ? 'تكريمات وجوائز' : 'Awards & Recognition'}
                </div>
                <h2 className="mb-3 text-2xl font-black text-white md:text-4xl">
                  {isAr ? 'معترف بنا في أهم منصة تقنية في المنطقة' : 'Recognized at the region\'s biggest tech platform'}
                </h2>
                <p className="text-slate-300 leading-8">
                  {isAr
                    ? 'شغلنا واتصالاتنا التعليمية متكرّمة في Techne Summit — أكبر فعالية تقنية وريادة أعمال في البحر المتوسط — بما في ذلك نسخة 2022، حيث تم تكريم فرقنا ومشاريع طلابنا أمام رواد الصناعة والمستثمرين. الكورسات دي مش غريبة عن الواقع — دي امتداد لنفس الشغل اللي بيحصل على الأرض.'
                    : 'Our work and educational outreach have been repeatedly recognized at Techne Summit — the largest tech & entrepreneurship event in the Mediterranean — including the 2022 edition, where our teams and student projects were honored in front of industry leaders and investors. These courses are not detached from reality — they are an extension of the same work happening on the ground.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                  <span className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-semibold text-slate-200">Techne Summit 2022</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-semibold text-slate-200">{isAr ? 'تكريم الفرق الطلابية' : 'Student teams honored'}</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-semibold text-slate-200">{isAr ? 'حضور في أكبر فعالية تقنية' : 'Present at the region\'s top tech event'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Student success stories */}
      <section className="border-y border-white/5 bg-white/[0.02] py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">
              <Globe className="h-4 w-4" aria-hidden="true" />
              {isAr ? 'قصص نجاح طلابنا' : 'Our Students\' Success Stories'}
            </div>
            <h2 className="mb-4 text-3xl font-bold md:text-5xl">
              {isAr ? 'خريجونا بيشتغلوا في شركات عالمية' : 'Our graduates work at global companies'}
            </h2>
            <p className="text-slate-400">
              {isAr
                ? 'طلابنا مش بيقفوا عند الشهادة — بيكملوا في شركات محلية وعالمية، وشغالين عن بُعد من كندا وأوروبا والخليج والولايات المتحدة.'
                : 'Our students do not stop at the certificate — they go on to work at local and international companies, remotely from Canada, Europe, the Gulf, and the United States.'}
            </p>
          </div>

          <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
            {['Canada', 'UAE', 'Saudi Arabia', 'Europe', 'USA'].map((country) => (
              <span key={country} className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {isAr ? ({ Canada: 'كندا', 'UAE': 'الإمارات', 'Saudi Arabia': 'السعودية', Europe: 'أوروبا', USA: 'أمريكا' } as Record<string, string>)[country] : country}
              </span>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {successStories.map((story, i) => (
              <motion.div
                key={story.image}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
              >
                <div className="relative h-52 w-full">
                  <Image src={story.image} alt={isAr ? story.nameAr : story.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#02040f] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/90 px-3 py-1 text-xs font-black text-slate-950">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {isAr ? story.countryAr : story.country}
                  </div>
                </div>
                <div className="p-6">
                  <p className="mb-3 text-sm italic leading-7 text-slate-300">&ldquo;{story.quote}&rdquo;</p>
                  <p className="text-xs font-semibold text-slate-400">{isAr ? story.nameAr : story.name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/5 bg-white/[0.02] py-20">
        <div className="container mx-auto px-6 text-center">
          <Briefcase className="mx-auto mb-6 h-12 w-12 text-cyan-300" aria-hidden="true" />
          <h2 className="mx-auto mb-4 max-w-2xl text-3xl font-bold md:text-5xl">
            {isAr ? 'سنة من دلوقتي، هتكون شاكر إنك بدأت النهارده' : 'A year from now, you will thank yourself for starting today'}
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-lg text-slate-400">
            {isAr
              ? 'المهارات دي بتتقاضى في السوق — والشركات بتدور عليها كل يوم. السؤال مش "هل أقدر أتعلم؟" — السؤال "إمتى هبدأ؟"'
              : 'These skills are paid in the market — and companies are looking for them every day. The question is not "can I learn?" — it is "when do I start?"'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="h-13 rounded-xl bg-cyan-300 px-8 font-bold text-slate-950 hover:bg-cyan-200">
              <a href={bundleLink(isAr)} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-5 w-5" aria-hidden="true" />
                {isAr ? 'ابدأ على واتساب' : 'Start on WhatsApp'}
              </a>
            </Button>
            <Button asChild size="lg" variant="ghost" className="h-13 rounded-xl px-6 text-white hover:bg-white/10">
              <Link href="/store">
                {isAr ? 'أو تصفّح متجرنا' : 'Or browse our store'}
                {isRTL ? <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> : <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
