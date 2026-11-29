'use client'

import { motion } from 'framer-motion'
import { useCustomCursor } from '@/hooks/useCustomCursor'
import { useScrollTrigger } from '@/hooks/useScrollTrigger'
import AnimatedText from '@/components/ui/AnimatedText'
import MagneticButton from '@/components/ui/MagneticButton'
import { ArrowLeft, Calendar, Users, Clock, ExternalLink, Code, Palette, Target } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'

interface ProjectClientProps {
  project: {
    title: string
    category: string
    description: string
    image: string
    gallery?: string[]
    tags: string[]
    overview: string
    challenge: string
    solution: string
    technologies: string[]
    timeline: string
    team: number
  }
  slug: string
}

const PROJECT_COPY_AR: Record<string, {
  category: string
  description: string
  overview: string
  challenge: string
  solution: string
}> = {
  alkhunaizan: {
    category: 'تطوير المواقع',
    description: 'موقع قانوني احترافي بتصميم حديث وتجربة استخدام سلسة.',
    overview: 'موقع قانوني متكامل يعرض خبرات المكتب وخدماته بأسلوب احترافي.',
    challenge: 'إنشاء حضور رقمي لمكتب محاماة يجمع بين الاحترافية وسهولة التواصل.',
    solution: 'تطوير واجهة عصرية واضحة، مع تنقل سهل ومعلومات شاملة عن الخدمات.',
  },
  'kareem-hafez': {
    category: 'التجارة الإلكترونية',
    description: 'منصة تجارة إلكترونية للأدوات الصناعية مع خيارات تصفية متقدمة.',
    overview: 'حل متكامل للتجارة الإلكترونية لبيع الأدوات والمعدات الصناعية.',
    challenge: 'إنشاء منصة قابلة للتوسع تدعم كتالوج منتجات واسعاً ومرشحات دقيقة.',
    solution: 'تطبيق البحث والتصفية المتقدمة وتبسيط تجربة اختيار المنتجات وشرائها.',
  },
  're-ramen': {
    category: 'الأطعمة والمشروبات',
    description: 'موقع عصري لمطعم يتضمن نظاماً للطلب عبر الإنترنت.',
    overview: 'موقع حيوي لمطعم مع إمكانات متكاملة لاستقبال الطلبات عبر الإنترنت.',
    challenge: 'إنشاء تجربة جذابة تشجع الزوار على استكشاف القائمة وإتمام الطلبات.',
    solution: 'تصميم نظام طلبات واضح وسهل الاستخدام مع قائمة قابلة للتحديث.',
  },
  'maazen-elharam': {
    category: 'العقارات',
    description: 'منصة عقارية تعرض الوحدات وتتيح البحث عن العقارات.',
    overview: 'منصة متكاملة للعقارات تتضمن قوائم الوحدات وأدوات البحث.',
    challenge: 'إنشاء نظام موثوق للبحث عن العقارات وتصفيتها.',
    solution: 'تطوير بحث متقدم مع تكامل الخرائط وصفحات تفصيلية لكل عقار.',
  },
  'hab-constructions': {
    category: 'الإنشاءات',
    description: 'موقع تعريفي لشركة إنشاءات مع معرض لمشاريعها.',
    overview: 'موقع احترافي لشركة إنشاءات يبرز أعمالها ومشاريعها.',
    challenge: 'تقديم المشاريع الإنشائية بطريقة مرئية واضحة وجذابة.',
    solution: 'تصميم واجهة مرتبة ومعرض صور عالي الجودة لعرض المشاريع.',
  },
  'brand-identity': {
    category: 'الهوية البصرية',
    description: 'نظام متكامل للهوية البصرية يتضمن الإرشادات وأصول التصميم.',
    overview: 'هوية متكاملة تشمل الشعار والألوان والخطوط وإرشادات الاستخدام.',
    challenge: 'بناء هوية متناسقة تعبّر عن العلامة وتناسب جمهورها.',
    solution: 'إعداد نظام تصميم شامل مدعوم بإرشادات واضحة وأصول جاهزة للاستخدام.',
  },
  'bakery-brand': {
    category: 'الهوية البصرية',
    description: 'هوية عصرية لمخبز تشمل الشعار والعناصر المرئية.',
    overview: 'هوية لمخبز معاصر بعناصر بصرية دافئة ومرحبة.',
    challenge: 'ابتكار علامة مميزة في سوق تنافسي للمخابز.',
    solution: 'تصميم شعار فريد ولوحة ألوان وخطوط متناسقة.',
  },
  'pamela-fashion': {
    category: 'الهوية البصرية',
    description: 'هوية أنيقة لعلامة أزياء مع تصميم شعار راقٍ.',
    overview: 'هوية راقية لعلامة أزياء تعكس مكانتها الفاخرة.',
    challenge: 'إنشاء علامة متطورة تجذب المهتمين بالموضة.',
    solution: 'تطوير شعار أنيق بعناصر تصميم خالدة.',
  },
  'jony-beats': {
    category: 'الهوية البصرية',
    description: 'هوية حيوية لمنتج موسيقي مع تصميم شعار ديناميكي.',
    overview: 'هوية بصرية مليئة بالحيوية لعلامة منتج موسيقي.',
    challenge: 'التعبير عن طاقة الإنتاج الموسيقي ضمن علامة مميزة.',
    solution: 'تصميم شعار جريء بألوان نابضة وخطوط عصرية.',
  },
  'firm-corporate': {
    category: 'الهوية البصرية',
    description: 'هوية مؤسسية لشركة تقدم خدمات مهنية.',
    overview: 'هوية مؤسسية احترافية لشركة خدمات.',
    challenge: 'إنشاء صورة موثوقة ومهنية تعكس طبيعة الخدمات.',
    solution: 'تطوير شعار أنيق وواضح يعتمد على خطوط قوية.',
  },
  'exit-nightlife': {
    category: 'الهوية البصرية',
    description: 'هوية نابضة بالحياة لوجهة ترفيهية ليلية.',
    overview: 'هوية بصرية حيوية لمكان ترفيهي تعكس أجواءه.',
    challenge: 'التعبير عن حيوية المكان وأجوائه المميزة.',
    solution: 'تصميم شعار جريء بألوان مستوحاة من أضواء الليل وخطوط عصرية.',
  },
  'ys-creative': {
    category: 'الهوية البصرية',
    description: 'هوية عصرية لاستوديو إبداعي.',
    overview: 'هوية حديثة لاستوديو إبداعي يعكس الابتكار.',
    challenge: 'بناء علامة تعبّر عن الإبداع والتجديد.',
    solution: 'تصميم شعار مميز بعناصر بصرية ديناميكية.',
  },
  'zina-beauty': {
    category: 'الهوية البصرية',
    description: 'هوية أنيقة لعلامة تجميل بتصميم راقٍ.',
    overview: 'هوية أنيقة لعلامة تجميل بعناصر بصرية متناسقة.',
    challenge: 'ابتكار علامة تجذب المهتمين بالجمال وتعكس الرقي.',
    solution: 'تصميم شعار راقٍ بعناصر أنثوية وألوان متوازنة.',
  },
}

const StudioProjectClient = ({ project, slug }: ProjectClientProps) => {
  const { locale, isRTL } = useLanguage()
  const ar = locale === 'ar'
  const localizedCopy = ar ? PROJECT_COPY_AR[slug] : undefined
  const { addHoverEffect, removeHoverEffect } = useCustomCursor()
  
  const { elementRef: heroRef, isVisible: heroVisible, hasBeenVisible: heroHasBeenVisible } = useScrollTrigger({ 
    threshold: 0.1,
    triggerOnce: true 
  })

  const { elementRef: contentRef, isVisible: contentVisible, hasBeenVisible: contentHasBeenVisible } = useScrollTrigger({ 
    threshold: 0.1,
    triggerOnce: true 
  })

  return (
    <div lang={locale} dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background-primary">
      {/* Hero Section */}
      <section 
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Background */}
        <div className="absolute inset-0">
          {/* Grid overlay removed - causing unwanted horizontal lines */}
          <div className="absolute inset-0 bg-gradient-to-b from-background-primary via-background-primary/90 to-background-primary" />
        </div>

        {/* Main Content */}
        <motion.div 
          className="relative z-10 text-center max-w-6xl mx-auto px-6"
          initial={{ opacity: 0, y: 60 }}
          animate={heroHasBeenVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={heroHasBeenVisible ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.2, duration: 1, ease: 'easeOut' }}
            className={`absolute top-8 ${isRTL ? 'right-6' : 'left-6'}`}
          >
            <Link href="/projects">
              <MagneticButton
                variant="outline"
                size="sm"
                className="border-accent-primary text-accent-primary hover:bg-accent-primary hover:text-white"
              >
                <ArrowLeft className={`w-4 h-4 ms-2 ${isRTL ? 'rotate-180' : ''}`} />
                {ar ? 'العودة إلى المشاريع' : 'Back to Projects'}
              </MagneticButton>
            </Link>
          </motion.div>

          {/* Project Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={heroHasBeenVisible ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.4, duration: 1, ease: 'easeOut' }}
            className="relative w-full max-w-4xl mx-auto mb-12 aspect-video rounded-2xl overflow-hidden"
          >
            <Image
              src={project.image}
              alt={project.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 60vw"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-infogra-background/50 to-transparent" />
          </motion.div>

          {/* Project Title */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={heroHasBeenVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
            className="mb-8"
          >
            <div className="flex items-center justify-center gap-4 mb-4">
              <span className="text-accent-primary text-sm tracking-widest uppercase font-semibold">
                {localizedCopy?.category || project.category}
              </span>
              <div className="w-16 h-px bg-accent-primary" />
            </div>
            <AnimatedText
              text={project.title}
              className="text-4xl md:text-6xl font-bold text-text-primary mb-6 leading-tight"
              type="words"
              animation="slideUp"
              stagger={0.1}
              delay={1}
            />
            <p className="text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
              {localizedCopy?.description || project.description}
            </p>
          </motion.div>

          {/* Tags */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={heroHasBeenVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 1.4, duration: 1, ease: 'easeOut' }}
            className="flex flex-wrap justify-center gap-3"
          >
            {project.tags.map((tag, index) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={heroHasBeenVisible ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 1.6 + index * 0.1, duration: 0.6 }}
                className="px-4 py-2 bg-accent-primary/20 border border-accent-primary/30 rounded-full text-sm text-text-secondary"
              >
                {tag}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Project Details */}
      <section 
        ref={contentRef}
        className="py-24 bg-background-secondary"
      >
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-12">
              {/* Overview */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={contentHasBeenVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2, duration: 1, ease: 'easeOut' }}
              >
                <h2 className="text-3xl font-bold text-text-primary mb-6">{ar ? 'نبذة عن المشروع' : 'Overview'}</h2>
                <p className="text-text-secondary leading-relaxed text-lg">
                  {localizedCopy?.overview || project.overview}
                </p>
              </motion.div>

              {/* Challenge */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={contentHasBeenVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.4, duration: 1, ease: 'easeOut' }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <Target className="w-6 h-6 text-accent-primary" />
                  <h3 className="text-2xl font-bold text-text-primary">{ar ? 'التحدي' : 'Challenge'}</h3>
                </div>
                <p className="text-text-secondary leading-relaxed text-lg">
                  {localizedCopy?.challenge || project.challenge}
                </p>
              </motion.div>

              {/* Solution */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={contentHasBeenVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.6, duration: 1, ease: 'easeOut' }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <Code className="w-6 h-6 text-accent-primary" />
                  <h3 className="text-2xl font-bold text-text-primary">{ar ? 'الحل' : 'Solution'}</h3>
                </div>
                <p className="text-text-secondary leading-relaxed text-lg">
                  {localizedCopy?.solution || project.solution}
                </p>
              </motion.div>

              {/* Technologies */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={contentHasBeenVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <Palette className="w-6 h-6 text-accent-primary" />
                  <h3 className="text-2xl font-bold text-text-primary">{ar ? 'التقنيات المستخدمة' : 'Technologies Used'}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {project.technologies.map((tech, index) => (
                    <motion.div
                      key={tech}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={contentHasBeenVisible ? { opacity: 1, scale: 1 } : {}}
                      transition={{ delay: 1 + index * 0.1, duration: 0.6 }}
                      className="bg-background-tertiary px-4 py-3 rounded-lg border border-border-medium/20 text-center"
                    >
                      <span className="text-text-primary font-medium">{tech}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Project Info */}
              <motion.div
                initial={{ opacity: 0, x: 60 }}
                animate={contentHasBeenVisible ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.4, duration: 1, ease: 'easeOut' }}
                className="bg-background-tertiary rounded-2xl p-8 border border-border-medium/20"
              >
                <h3 className="text-xl font-bold text-text-primary mb-6">{ar ? 'تفاصيل المشروع' : 'Project Details'}</h3>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-accent-primary" />
                    </div>
                    <div>
                      <div className="text-sm text-text-secondary">{ar ? 'المدة' : 'Timeline'}</div>
                      <div className="text-text-primary font-medium">
                        {ar ? project.timeline.replace(/\bweeks?\b/i, 'أسابيع') : project.timeline}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-accent-primary" />
                    </div>
                    <div>
                      <div className="text-sm text-text-secondary">{ar ? 'حجم الفريق' : 'Team Size'}</div>
                      <div className="text-text-primary font-medium">{project.team} {ar ? 'أفراد' : 'members'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-accent-primary" />
                    </div>
                    <div>
                      <div className="text-sm text-text-secondary">{ar ? 'الحالة' : 'Status'}</div>
                      <div className="text-text-primary font-medium">{ar ? 'مكتمل' : 'Completed'}</div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* CTA */}
              <motion.div
                initial={{ opacity: 0, x: 60 }}
                animate={contentHasBeenVisible ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.6, duration: 1, ease: 'easeOut' }}
              >
                <MagneticButton
                  size="lg"
                  className="w-full bg-accent-primary text-white hover:bg-accent-secondary hover:shadow-glow"
                >
                  <ExternalLink className="w-5 h-5 me-2" />
                  {ar ? 'عرض المشروع' : 'View Live Project'}
                </MagneticButton>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default StudioProjectClient
