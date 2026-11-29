'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { Message, UserPreferences, PageType } from '@/types/ai-assistant'
import { generateResponse, getPageType } from '@/lib/ai/conversation-service'
import { isCatalogShoppingQuery } from '@/lib/ai/shopping-categories'

interface ShoppingContext {
  category?: string
  brand?: string
  budget?: number
  minPrice?: number
  specs: {
    refreshRate?: number
    screenSize?: number
    ramGB?: number
    storageGB?: number
    resolution?: string
    socket?: string
    gpuModel?: string
    ddrGen?: number
  }
  gaming?: boolean
  cheapest?: boolean
  best?: boolean
  terms?: string[]
  lastProductIds?: string[]
}

interface AIAssistantContextType {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  isTyping: boolean
  messages: Message[]
  suggestions: string[]
  preferences: UserPreferences
  shoppingContext: ShoppingContext | null
  clearShoppingContext: () => void
  sendMessage: (content: string) => void
  clearChat: () => void
  trackProductView: (productId: string) => void
  currentPage: string
  pageType: PageType
}

const AIAssistantContext = createContext<AIAssistantContextType | undefined>(undefined)

const defaultPreferences: UserPreferences = {
  language: undefined, // No default - detect from user input
  budget: undefined,
  category: undefined,
  brand: undefined,
  interests: [],
  viewedProducts: [],
  conversationCount: 0,
}

const defaultShoppingContext: ShoppingContext = {
  specs: {},
}

// Pure functions - defined outside component to avoid recreation on every render
function extractBudget(content: string): [number, number] | undefined {
  const budgetPatterns = [
    /under\s*(\d[\d,]*)/i,
    /below\s*(\d[\d,]*)/i,
    /less than\s*(\d[\d,]*)/i,
    /أقل من\s*(\d[\d,]*)/,
    /تحت\s*(\d[\d,]*)/,
    /ميزانية\s*(\d[\d,]*)/,
    /budget\s*(\d[\d,]*)/i,
    // Egyptian Arabic patterns
    /في حدود\s*(\d[\d,]*)/,
    /حول\s*(\d[\d,]*)/,
    /تقريبا\s*(\d[\d,]*)/,
    /حوالي\s*(\d[\d,]*)/,
    // Mixed patterns
    /(\d[\d,]*)\s*egp/i,
    /(\d[\d,]*)\s*ج\.م/i,
    /(\d[\d,]*)\s*جنيه/i,
    /(\d[\d,]*)\s*k/i,
    /(\d[\d,]*)\s*الف/i,
  ]
  for (const pattern of budgetPatterns) {
    const match = content.match(pattern)
    if (match) {
      let num = parseInt(match[1].replace(/,/g, ''), 10)
      // Handle "k" or "الف" (thousand)
      if (content.toLowerCase().includes('k') || content.includes('الف')) {
        num = num * 1000
      }
      if (!isNaN(num) && num > 0) return [0, num]
    }
  }
  return undefined
}

function extractInterests(content: string): string[] {
  const interests: string[] = []
  const interestKeywords: Record<string, string[]> = {
    gaming: ['gaming', 'game', 'gamer', 'ألعاب', 'قيمر', 'جيمنج', 'لعب', 'لعيب'],
    programming: ['programming', 'code', 'developer', 'برمجة', 'مطور', 'كود', 'سوفتوير'],
    design: ['design', 'designer', 'ui', 'ux', 'تصميم', 'ديزاين', 'جرافيك'],
    business: ['business', 'office', 'company', 'أعمال', 'مكتب', 'شركة'],
    editing: ['editing', 'video', 'photo', 'photo editing', 'مونتاج', 'تصوير', 'فيديو'],
    content: ['content', 'social media', 'content creation', 'محتوى', 'سوشيال ميديا'],
    music: ['music', 'audio', 'sound', 'موسيقى', 'صوت', 'أوديو'],
    student: ['student', 'study', 'school', 'university', 'طالب', 'دراسة', 'جامعة'],
    casual: ['casual', 'home', 'personal', 'استخدام شخصي', 'بيت', 'منزلي'],
  }
  const contentLower = content.toLowerCase()
  for (const [interest, keywords] of Object.entries(interestKeywords)) {
    if (keywords.some(k => contentLower.includes(k))) {
      interests.push(interest)
    }
  }
  return interests
}

// Follow-up detection: short constraint refinements while a shopping context is active
const FOLLOW_UP_PATTERN = /(\d|hz|هرتز|جيجا|gb|tb|بوصة|انش|"|ddr|rtx|gtx|rx|intel|amd|nvidia|hp|dell|lenovo|msi|asus|samsung|lg|aoc|am4|am5|lga|سوكيت|مقاس|سرعة|تحديث|دقة|الوان|لون|new|used|مستعمل|جديد|ارخص|أغلى|اغلى|زود|زوّد|زودها|قلل|نقص|كده|كدا|برضه|برضو|كمان|بدل|غير|شيل|امسح|clear|show|اعرض|وريني|هات|جيب|لسه|فقط|only|instead|cheaper|expensive|bigger|smaller|faster|slower|cheapest|best|worst|more|less|higher|lower|upgrade|downgrade)/i
const CLEAR_PATTERN = /(شيل|امسح|clear|reset|بدون فلتر|show all|كل المنتجات|وريني كل|كل حاجه|ازاي|إزاي|كيف)/i

function contextHasConstraints(c: ShoppingContext | null): boolean {
  if (!c) return false
  return !!(c.category || c.brand || c.budget || c.minPrice || c.gaming || c.cheapest || c.best ||
    Object.keys(c.specs || {}).length > 0 || (c.terms && c.terms.length > 0))
}

function isFollowUp(content: string, hasContext: boolean): boolean {
  if (!hasContext) return false
  const trimmed = content.trim()
  if (trimmed.length > 120) return false
  return FOLLOW_UP_PATTERN.test(trimmed)
}

function contextToApi(context: ShoppingContext | null) {
  if (!context) return undefined
  return {
    category: context.category,
    brand: context.brand,
    budget: context.budget,
    minPrice: context.minPrice,
    specs: context.specs,
    gaming: context.gaming,
    cheapest: context.cheapest,
    best: context.best,
    terms: context.terms,
    lastProductIds: context.lastProductIds,
  }
}

function interpretedToContext(interpreted: any, previous: ShoppingContext | null): ShoppingContext {
  const specs = interpreted?.specs || {}
  const cleanSpecs = Object.fromEntries(Object.entries(specs).filter(([, v]) => v !== undefined && v !== null && v !== ''))
  const cleared: string[] = interpreted?.cleared || []
  const clearedSet = new Set(cleared)
  const clearAllExceptCategory = clearedSet.has('allExceptCategory')
  const hasAny = interpreted?.category || interpreted?.brand || interpreted?.budget || interpreted?.minPrice || Object.keys(cleanSpecs).length > 0 || interpreted?.gaming || interpreted?.cheapest || interpreted?.best || cleared.length > 0
  if (!hasAny) return previous || defaultShoppingContext
  const specCleared: Record<string, boolean> = {
    refreshRate: clearedSet.has('refreshRate'),
    screenSize: clearedSet.has('screenSize'),
    ramGB: clearedSet.has('ramGB'),
    storageGB: clearedSet.has('storageGB'),
    resolution: clearedSet.has('resolution'),
    socket: clearedSet.has('socket'),
    gpuModel: clearedSet.has('gpuModel'),
    ddrGen: clearedSet.has('ramGB'),
    storageType: clearedSet.has('storageGB'),
  }
  const mergedSpecs = { ...(previous?.specs || {}) }
  for (const [k, v] of Object.entries(cleanSpecs)) (mergedSpecs as any)[k] = v
  for (const [k, flag] of Object.entries(specCleared)) if (flag) delete (mergedSpecs as any)[k]
  return {
    category: clearedSet.has('all') ? undefined : (interpreted.category ?? previous?.category),
    brand: clearedSet.has('all') || clearAllExceptCategory ? undefined : (interpreted.brand ?? previous?.brand),
    budget: clearedSet.has('all') || clearAllExceptCategory || clearedSet.has('budget') ? undefined : (interpreted.budget ?? previous?.budget),
    minPrice: clearedSet.has('all') || clearAllExceptCategory || clearedSet.has('budget') ? undefined : (interpreted.minPrice ?? previous?.minPrice),
    specs: clearedSet.has('all') || clearAllExceptCategory ? {} : mergedSpecs,
    gaming: clearedSet.has('all') || clearAllExceptCategory ? undefined : (interpreted.gaming ?? previous?.gaming),
    cheapest: clearedSet.has('all') || clearAllExceptCategory ? undefined : (interpreted.cheapest ?? previous?.cheapest),
    best: clearedSet.has('all') || clearAllExceptCategory ? undefined : (interpreted.best ?? previous?.best),
    terms: clearedSet.has('all') || clearAllExceptCategory ? interpreted.terms : (interpreted.terms?.length ? interpreted.terms : previous?.terms),
    lastProductIds: clearedSet.has('all') || clearAllExceptCategory ? undefined : previous?.lastProductIds,
  }
}

export function AIAssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([
    'رشحلي شاشة في حدود 5000 جنيه', 'عايز لابتوب للشغل', 'قارنلي كروت الشاشة', 'عايز تجميعة كمبيوتر'
  ])
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences)
  const [shoppingContext, setShoppingContext] = useState<ShoppingContext | null>(null)

  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('infogra-assistant-messages')
      const savedPreferences = localStorage.getItem('infogra-assistant-preferences')
      const savedShopping = localStorage.getItem('infogra-shopping-context')
      if (savedMessages) setMessages(JSON.parse(savedMessages))
      if (savedPreferences) setPreferences(JSON.parse(savedPreferences))
      if (savedShopping) setShoppingContext(JSON.parse(savedShopping))
    } catch (error) {
      console.error('Failed to restore assistant conversation:', error)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('infogra-assistant-messages', JSON.stringify(messages))
    } catch (error) {
      console.error('Failed to save assistant conversation:', error)
    }
  }, [messages])

  useEffect(() => {
    try {
      localStorage.setItem('infogra-assistant-preferences', JSON.stringify(preferences))
    } catch (error) {
      console.error('Failed to save assistant preferences:', error)
    }
  }, [preferences])

  useEffect(() => {
    try {
      if (shoppingContext) {
        localStorage.setItem('infogra-shopping-context', JSON.stringify(shoppingContext))
      } else {
        localStorage.removeItem('infogra-shopping-context')
      }
    } catch (error) {
      console.error('Failed to save shopping context:', error)
    }
  }, [shoppingContext])
  
  const pathname = usePathname()
  const pageType = getPageType(pathname)

  // Keyboard shortcut: Ctrl+/ or Cmd+/ to toggle assistant
  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault()
        setIsOpen(prev => !prev)
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  // Welcome message on first open - Arabic-first per site default.
  // Language detection only inspects user messages, so this never forces a locale.
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: 'أهلاً بيك في INFOGRA 👋\nأنا مساعدك الذكي، أقدر أساعدك تلاقي المنتجات المناسبة لاحتياجاتك وميزانيتك من متجرنا.\nجرّب تسأل زي: "رشحلي شاشة في حدود 5000 جنيه" أو "عايز لابتوب للشغل".',
        timestamp: Date.now(),
      }])
      setSuggestions(['رشحلي شاشة في حدود 5000 جنيه', 'عايز لابتوب للشغل', 'قارنلي كروت الشاشة', 'عايز تجميعة كمبيوتر'])
    }
  }, [isOpen, messages.length])

  // Update suggestions based on page type
  useEffect(() => {
    const pageSuggestions: Record<PageType, string[]> = {
      home: ['رشحلي شاشة في حدود 5000 جنيه', 'عايز لابتوب للشغل', 'قارنلي كروت الشاشة', 'عايز تجميعة كمبيوتر'],
      store: ['لابتوبات جيمنج', 'كروت الشاشة', 'تجميعة كمبيوتر', 'العروض'],
      product: ['المواصفات', 'قارن المنتج', 'استفسار واتساب', 'منتجات مشابهة'],
      services: ['تطوير المواقع', 'تصميم واجهات', 'هوية العلامة', 'حلول الذكاء الاصطناعي'],
      portfolio: ['طريقة العمل', 'ابدأ مشروعك', 'عرض الخدمات', 'تواصل معنا'],
      contact: ['ارسال رسالة', 'واتساب', 'احجز استشارة', 'موقع المكتب'],
      faq: ['تواصل مع الدعم', 'عرض الخدمات', 'تجميعة كمبيوتر', 'المتجر'],
      about: ['فريقنا', 'الخدمات', 'الأعمال', 'تواصل معنا'],
      other: ['الرئيسية', 'المتجر', 'الخدمات', 'تواصل معنا'],
    }
    setSuggestions(pageSuggestions[pageType] || pageSuggestions.other)
  }, [pageType])

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMessage])
    setIsTyping(true)

    // Detect language
    const detectedLang = /[\u0600-\u06FF]/.test(content) ? 'ar' : 'en'
    
    // Extract and update preferences
    const budget = extractBudget(content)
    const interests = extractInterests(content)
    
    setPreferences(prev => ({
      ...prev,
      language: detectedLang as 'en' | 'ar',
      conversationCount: prev.conversationCount + 1,
      budget: budget || prev.budget,
      interests: interests.length > 0 
        ? Array.from(new Set([...prev.interests, ...interests]))
        : prev.interests,
    }))

    // Simulate AI thinking delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700))

    try {
      // Get fresh preferences for response generation
      const currentPrefs: UserPreferences = {
        language: detectedLang as 'en' | 'ar',
        conversationCount: preferences.conversationCount + 1,
        budget: budget || preferences.budget,
        category: preferences.category,
        brand: preferences.brand,
        interests: interests.length > 0 
          ? Array.from(new Set([...preferences.interests, ...interests]))
          : preferences.interests,
        viewedProducts: preferences.viewedProducts,
      }

      const wantsShopping = isCatalogShoppingQuery(content) || isFollowUp(content, contextHasConstraints(shoppingContext))
      const wantsCompare = shoppingContext?.lastProductIds && shoppingContext.lastProductIds.length >= 2 &&
        /(قارن|compare|فرق|differences|ايه الفرق|which is better|انهي افضل)/i.test(content)
      let result: { response: string; products?: any[]; services?: any[]; navigation?: any[]; suggestions: string[] }

      if (wantsCompare) {
        const cmp = await fetch('/api/ai/shopping-tools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'compare_products', ids: shoppingContext!.lastProductIds }),
        })
        if (cmp.ok) {
          const data = await cmp.json()
          result = {
            response: detectedLang === 'ar'
              ? `مقارنة مباشرة بين ${data.products.length} منتجات من النتائج اللي رجعناها — كل المواصفات من الكتالوج الفعلي:`
              : `Direct comparison of ${data.products.length} products from your results — all specs from the live catalog:`,
            products: (data.products || []).map((p: any) => ({
              id: p.id, name: p.name, price: p.price, image: p.image, slug: p.id,
              brand: p.brand, sku: p.sku, stock: p.stock, specifications: p.specifications,
              reason: detectedLang === 'ar' ? 'من نتائج بحثك السابقة' : 'From your previous results',
            })),
            suggestions: detectedLang === 'ar' ? ['وريني منتجات تانية', 'هاتلي لابتوبات', 'كلمني واتساب'] : ['Show more products', 'Show me laptops', 'Contact on WhatsApp'],
          }
        } else {
          result = { response: detectedLang === 'ar' ? 'مش قادر أقارن دلوقتي، جرب تاني.' : 'Cannot compare right now, please try again.', suggestions: [] }
        }
      } else if (wantsShopping) {
        const shoppingResponse = await fetch('/api/ai/shopping-tools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'search_products',
            text: content,
            context: contextToApi(shoppingContext),
          }),
        })
        if (shoppingResponse.ok) {
          const shopping = await shoppingResponse.json()
          const interpreted = shopping.interpreted || {}
          const nextContext = interpretedToContext(interpreted, shoppingContext)
          if (shopping.products?.length) {
            nextContext.lastProductIds = shopping.products.map((p: any) => p.id)
          }
          setShoppingContext(nextContext)
          setPreferences((previous) => ({
            ...previous,
            category: interpreted.category || previous.category,
            brand: interpreted.brand || previous.brand,
            budget: interpreted.budget ? [0, interpreted.budget] : previous.budget,
          }))

          const budgetTxt = interpreted.budget ? ` EGP ${Number(interpreted.budget).toLocaleString()}` : ''
          if (shopping.builderIntent) {
            const btxt = interpreted.budget ? ` ${detectedLang === 'ar' ? `بحدود EGP ${Number(interpreted.budget).toLocaleString()}` : `around EGP ${Number(interpreted.budget).toLocaleString()}`}` : ''
            result = {
              response: detectedLang === 'ar'
                ? `فكرة حلوة! مفيش جهاز كامل جاهز${btxt} في الكتالوج الحالي، لكن تقدر تجمع PC مخصص من قطع حقيقية في المتجر — افتح PC Builder وهيقترح عليك التجميعة المناسبة:`
                : `Great idea! There's no prebuilt PC${btxt} in the current catalog, but you can assemble a custom one from real components — open the PC Builder and it'll suggest the right build:`,
              products: [],
              navigation: [{ label: detectedLang === 'ar' ? 'افتح PC Builder 💻' : 'Open PC Builder 💻', href: '/store/pc-builder' }],
              suggestions: detectedLang === 'ar' ? ['وريني كروت الشاشة', 'وريني معالجات', 'وريني رامات'] : ['Show graphics cards', 'Show processors', 'Show RAM'],
            }
          } else if (shopping.products?.length) {
            const specBits = [
              interpreted.specs?.refreshRate ? `${interpreted.specs.refreshRate}Hz` : '',
              interpreted.specs?.ramGB ? `${interpreted.specs.ramGB}GB RAM` : '',
              interpreted.specs?.screenSize ? `${interpreted.specs.screenSize}"` : '',
            ].filter(Boolean).join(', ')
            const categoryLabels: Record<string, { en: string; ar: string }> = {
              phones: { en: 'phones', ar: 'الهواتف' },
              speakers: { en: 'speakers', ar: 'مكبرات الصوت' },
              'security-systems': { en: 'security systems', ar: 'أنظمة الأمان' },
            }
            const categoryName = interpreted.category
              ? categoryLabels[interpreted.category]?.[detectedLang] || String(interpreted.category).replace(/-/g, ' ')
              : ''
            const totalMatches = Math.max(shopping.products.length, Number(shopping.totalMatching) || 0)
            const browseHref = interpreted.category
              ? `/store?category=${encodeURIComponent(interpreted.category)}`
              : '/store'
            result = {
              response: detectedLang === 'ar'
                ? `عرض ${shopping.products.length} من ${totalMatches} منتج متاح${categoryName ? ` في ${categoryName}` : ''}${budgetTxt ? ` بميزانية لحد${budgetTxt}` : ''}${specBits ? ` مع ${specBits}` : ''}. دي أقوى المطابقات من الكتالوج الفعلي:`
                : `Showing ${shopping.products.length} of ${totalMatches} available match(es)${categoryName ? ` in ${categoryName}` : ''}${budgetTxt ? ` within${budgetTxt}` : ''}${specBits ? ` matching ${specBits}` : ''}. Here are the strongest matches from the live catalog:`,
              products: shopping.products,
              navigation: [{
                label: detectedLang === 'ar' ? `تصفح كل ${categoryName || 'المنتجات'}` : `Browse all ${categoryName || 'products'}`,
                href: browseHref,
              }],
              suggestions: [
                ...(shopping.products.slice(0, 2).map((p: any) => p.name).filter(Boolean)),
                detectedLang === 'ar' ? 'قارنهم' : 'Compare them',
                detectedLang === 'ar' ? 'وريني بدائل' : 'Show alternatives',
              ].slice(0, 4),
            }
          } else if (shopping.alternatives?.length) {
            result = {
              response: detectedLang === 'ar'
                ? `مفيش منتجات متاحة جوه الميزانية دي بالظبط. دي أقرب البدائل — كلها فوق الميزانية بشوية ومش متاحة بالأرقام اللي طلبتها:`
                : `No products currently in stock match that exact budget. These are the closest alternatives — all slightly above your budget:`,
              products: shopping.alternatives,
              suggestions: detectedLang === 'ar' ? ['زوّد الميزانية', 'شيل شرط من الشروط', 'وريني كل المنتجات'] : ['Increase budget', 'Remove a constraint', 'Show all products'],
            }
          } else {
            const browseHref = interpreted.category
              ? `/store?category=${encodeURIComponent(interpreted.category)}`
              : '/store'
            result = {
              response: detectedLang === 'ar'
                ? 'ملقيناش منتج متاح بالمواصفات والميزانية دي حالياً. جرب تزود الميزانية، تشيل شرط معين، أو تقولي عايز إيه بديل.'
                : 'No available product currently matches those specs and budget. Try raising the budget, removing a constraint, or ask for alternatives.',
              products: [],
              navigation: [{ label: detectedLang === 'ar' ? 'تصفح المتجر' : 'Browse the store', href: browseHref }],
              suggestions: detectedLang === 'ar'
                ? ['زوّد الميزانية', 'شيل الشروط', 'اعرض كل الشاشات', 'كلمني واتساب']
                : ['Raise the budget', 'Clear constraints', 'Show all monitors', 'WhatsApp us'],
            }
          }
        } else {
          console.error('Shopping tools API request failed:', shoppingResponse.status)
          result = {
            response: detectedLang === 'ar'
              ? 'مش قادر أوصل لكتالوج المتجر دلوقتي. تقدر تتصفح المنتجات مباشرة أو تحاول تاني بعد شوية.'
              : 'I can’t reach the live store catalog right now. Browse the store directly or try again in a moment.',
            navigation: [{ label: detectedLang === 'ar' ? 'تصفح المتجر' : 'Browse the store', href: '/store' }],
            suggestions: detectedLang === 'ar' ? ['حاول تاني', 'تصفح المتجر'] : ['Try again', 'Browse the store'],
          }
        }
      } else {
        result = await generateResponse(content, pageType, detectedLang, currentPrefs)
      }

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: result.response,
        timestamp: Date.now(),
        products: result.products,
        services: result.services,
        navigation: result.navigation,
        suggestions: result.suggestions
      }

      setMessages(prev => [...prev, assistantMessage])
      setSuggestions(result.suggestions)
    } catch (error) {
      console.error('AI response error:', error)
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: detectedLang === 'ar'
          ? 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى. 😊'
          : 'Sorry, something went wrong. Please try again. 😊',
        timestamp: Date.now(),
        suggestions: detectedLang === 'ar'
          ? ['تواصل معنا', 'الرئيسية']
          : ['Contact Us', 'Home']
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }, [pageType, preferences, shoppingContext])

  const trackProductView = useCallback((productId: string) => {
    setPreferences(prev => ({
      ...prev,
      viewedProducts: Array.from(new Set([...prev.viewedProducts, productId])).slice(-20)
    }))
  }, [])

  const clearChat = useCallback(() => {
    setMessages([])
    setPreferences(defaultPreferences)
    setShoppingContext(null)
    setSuggestions(['Featured Products', 'Our Services', 'Build PC', 'Contact Us'])
  }, [])

  const clearShoppingContext = useCallback(() => {
    setShoppingContext(null)
  }, [])

  return (
    <AIAssistantContext.Provider
      value={{
        isOpen,
        setIsOpen,
        isTyping,
        messages,
        suggestions,
        preferences,
        shoppingContext,
        clearShoppingContext,
        sendMessage,
        clearChat,
        trackProductView,
        currentPage: pathname,
        pageType
      }}
    >
      {children}
    </AIAssistantContext.Provider>
  )
}

export function useAIAssistant() {
  const context = useContext(AIAssistantContext)
  if (context === undefined) {
    throw new Error('useAIAssistant must be used within an AIAssistantProvider')
  }
  return context
}
