'use client'

import { useState, useRef, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import ReactMarkdown from 'react-markdown'
import { useAIAssistant } from '@/providers/AIAssistantProvider'
import { useLanguage } from '@/providers/LanguageProvider'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { X, Send, Sparkles, Trash2, Keyboard, Maximize2, Minimize2, ExternalLink, ShoppingCart, Columns3 } from 'lucide-react'
import { useCart } from '@/lib/store/cart-context'

const GlobalAIRobot = dynamic(() => import('@/components/three/objects/GlobalAIRobot').then(mod => ({ default: mod.GlobalAIRobot })), {
  ssr: false,
  loading: () => (
    <div className="w-[100px] h-[100px] bg-accent-primary/20 rounded-full animate-pulse" />
  )
})

export default function AssistantWidget() {
  const { isOpen, setIsOpen, isTyping, messages, suggestions, sendMessage, clearChat } = useAIAssistant()
  const pathname = usePathname()
  const isAssistantPage = pathname === '/assistant'
  const [isHovered, setIsHovered] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [showTooltip, setShowTooltip] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [comparedIds, setComparedIds] = useState<string[]>([])
  const [comparison, setComparison] = useState<any[] | null>(null)
  const { addItem } = useCart()
  const { locale } = useLanguage()
  const ar = locale === 'ar'
  const fmtPrice = (n: number) => `${ar ? 'ج.م' : 'EGP'} ${n.toLocaleString(ar ? 'ar-EG' : 'en-US')}`
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
  }, [messages, isTyping])

  // Focus input when panel opens (not on page load)
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus()
        // Ensure keyboard events are captured
        inputRef.current?.click()
      }, 300)
    }
  }, [isOpen])

  // Focus trap
  useEffect(() => {
    if (!isOpen || !panelRef.current) return

    const panel = panelRef.current
    const focusableElements = panel.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    if (!firstElement || !lastElement) return

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
    }

    panel.addEventListener('keydown', handleTab)
    return () => panel.removeEventListener('keydown', handleTab)
  }, [isOpen])

  // Return focus to trigger on close
  useEffect(() => {
    if (!isOpen && triggerRef.current && !isAssistantPage) {
      triggerRef.current.focus()
    }
  }, [isOpen, isAssistantPage])

  // Listen for custom event to toggle from other components
  useEffect(() => {
    const handleToggle = () => setIsOpen(!isOpen)
    window.addEventListener('toggle-ai-assistant', handleToggle as EventListener)
    return () => window.removeEventListener('toggle-ai-assistant', handleToggle as EventListener)
  }, [setIsOpen, isOpen])

  const handleSend = async () => {
    if (inputValue.trim()) {
      const message = inputValue.trim()
      sendMessage(message)
      setInputValue('')

      // Automatically send email to infograofficial1@gmail.com
      try {
        await fetch('/api/send-message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message,
            userName: 'Website Visitor',
            userEmail: 'infograofficial1@gmail.com',
          }),
        })
        console.log('Message sent to infograofficial1@gmail.com')
      } catch (error) {
        console.error('Failed to send email:', error)
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion)
  }

  const handleNavigation = (href: string) => {
    window.location.href = href
  }

  const renderChatCard = (expanded: boolean) => (
    <Card className={`glass-dark shadow-2xl overflow-hidden ${expanded ? 'h-full flex flex-col' : ''}`} role="dialog" aria-label={ar ? 'محادثة المساعد الذكي' : 'AI Assistant Chat'} dir={ar ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="shrink-0 bg-gradient-to-r from-accent-primary to-accent-secondary border-b border-white/10 p-4 lg:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-body font-semibold text-white">{ar ? 'مساعد INFOGRA' : 'INFOGRA Assistant'}</h3>
              <p className="text-caption text-white">{ar ? 'مساعد ذكي للتسوق' : 'AI-Powered Helper'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 lg:gap-2">
            {!isAssistantPage && (
              <button
                onClick={() => setIsExpanded((prev) => !prev)}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                aria-label={isExpanded ? (ar ? 'تصغير المساعد' : 'Collapse assistant') : (ar ? 'تكبير المساعد' : 'Expand assistant')}
                title={isExpanded ? (ar ? 'تصغير' : 'Collapse') : (ar ? 'تكبير' : 'Expand')}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4 text-white" /> : <Maximize2 className="w-4 h-4 text-white" />}
              </button>
            )}
            {!isAssistantPage && (
              <button
                onClick={() => window.open('/assistant', '_blank', 'noopener')}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                aria-label={ar ? 'فتح المساعد في تبويب جديد' : 'Open assistant in new tab'}
                title={ar ? 'فتح في تبويب جديد' : 'Open in new tab'}
              >
                <ExternalLink className="w-4 h-4 text-white" />
              </button>
            )}
            <button
              onClick={clearChat}
              className="p-2 rounded-lg hover:bg-white/20 transition-colors"
              title={ar ? 'مسح المحادثة' : 'Clear chat'}
            >
              <Trash2 className="w-4 h-4 text-white" />
            </button>
            {!isAssistantPage && (
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                aria-label={ar ? 'إغلاق المساعد' : 'Close assistant'}
              >
                <X className="w-5 h-5 text-white" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className={`${expanded ? 'flex-1 min-h-0' : 'h-[400px]'} overflow-y-auto p-4 lg:p-5 space-y-4 custom-scrollbar`}
        style={{ overscrollBehavior: 'contain' }}
        onClick={() => inputRef.current?.focus()}
        onWheel={(e) => {
          e.stopPropagation()
        }}
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <Sparkles className="w-10 h-10 text-accent-primary mb-3 opacity-60" />
            <p className="text-body text-white/80 mb-1">{ar ? 'إزاي أقدر أساعدك النهارده؟' : 'How can I help you today?'}</p>
            <p className="text-small text-white/50">{ar ? 'دوّر على منتجات، قارن المواصفات، أو اسأل عن خدماتنا' : 'Search products, compare specs, or ask about our services'}</p>
          </div>
        )}
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              dir="auto"
              className={`max-w-[85%] rounded-2xl p-4 lg:p-5 ${
                message.role === 'user'
                  ? 'bg-accent-primary text-white'
                  : 'bg-white/10 text-white'
              }`}
            >
              {/* Markdown rendered content */}
              <div className="text-body prose prose-sm max-w-none prose-invert [&_*]:text-white prose-headings:text-white prose-p:text-white prose-strong:text-white prose-li:text-white prose-a:text-accent-highlight prose-code:text-white prose-pre:text-white prose-blockquote:text-white">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>

              {/* Product suggestions */}
              {message.products && message.products.length > 0 && (
                <div className={`mt-4 ${expanded ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : 'space-y-2'}`}>
                  {message.products.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`bg-white/[0.08] border rounded-xl p-3 ${product.overBudget ? 'border-amber-400/40' : 'border-white/10'}`}
                    >
                      {product.overBudget && (
                        <p className="mb-2 text-caption text-amber-300">{ar ? '↑ أعلى من الميزانية المطلوبة' : '↑ Above requested budget'}</p>
                      )}
                      <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavigation(`/store/product/${product.slug || product.id}`)}>
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-16 h-16 bg-white rounded-lg object-contain p-1 flex-shrink-0" />
                        ) : (
                          <div className="w-16 h-16 bg-white/10 rounded-lg flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-small font-medium text-white truncate">{product.name}</p>
                          <p className="text-white font-semibold">{fmtPrice(product.price)}</p>
                          {product.brand && <p className="text-caption text-white/70">{product.brand}{product.sku ? ` · ${product.sku}` : ''}</p>}
                          {product.stock !== undefined && <p className="text-caption text-green-300">{product.stock > 0 ? (ar ? 'متوفر' : 'In stock') : (ar ? 'غير متوفر' : 'Out of stock')}</p>}
                        </div>
                      </div>
                      {product.reason && <p className="mt-2 text-caption text-white/80" dir="auto">{product.reason}</p>}
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <button onClick={() => handleNavigation(`/store/product/${product.slug || product.id}`)} className="min-h-10 rounded-lg border border-white/15 text-caption text-white">{ar ? 'عرض' : 'View'}</button>
                        <button
                          onClick={async () => {
                            const next = comparedIds.includes(product.id)
                              ? comparedIds.filter((id) => id !== product.id)
                              : [...comparedIds, product.id].slice(-4)
                            setComparedIds(next)
                            if (next.length >= 2) {
                              const response = await fetch('/api/ai/shopping-tools', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ action: 'compare_products', ids: next }),
                              })
                              if (response.ok) setComparison((await response.json()).products)
                            } else {
                              setComparison(null)
                            }
                          }}
                          className={`min-h-10 rounded-lg border text-caption ${comparedIds.includes(product.id) ? 'border-[#77a8ed] bg-[#1d54b8]/30 text-white' : 'border-white/15 text-white'}`}
                        >
                          <Columns3 className="mx-auto w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if ((product.stock || 0) > 0) addItem({ productId: product.id, name: product.name, price: product.price, image: product.image || '', sku: product.sku || '' })
                          }}
                          disabled={(product.stock || 0) <= 0}
                          className="min-h-10 rounded-lg bg-[#1d54b8] text-caption text-white disabled:opacity-40"
                        >
                          <ShoppingCart className="mx-auto w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {comparison && comparison.length >= 2 && (
                <div className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="mb-2 text-small font-semibold text-white">{ar ? 'مقارنة من الكتالوج' : 'Catalog comparison'}</p>
                  <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${comparison.length}, minmax(150px, 1fr))` }}>
                    {comparison.map((item) => (
                      <div key={item.id} className="rounded-lg border border-white/10 p-2">
                        <p className="text-caption font-medium text-white">{item.name}</p>
                        <p className="text-caption text-[#77a8ed]">{fmtPrice(Number(item.price))}</p>
                        <p className="text-caption text-green-300">{item.stock > 0 ? (ar ? 'متوفر' : 'In stock') : (ar ? 'غير متوفر' : 'Out of stock')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Service suggestions */}
              {message.services && message.services.length > 0 && (
                <div className="mt-4 space-y-2">
                  {message.services.map((service) => (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white/10 rounded-xl p-3 cursor-pointer hover:bg-white/20 transition-colors"
                      onClick={() => handleNavigation(service.href)}
                    >
                      <p className="text-small font-medium text-white">{service.name}</p>
                      <p className="text-caption text-white">{service.description}</p>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Navigation actions */}
              {message.navigation && message.navigation.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {message.navigation.map((nav, i) => (
                    <button
                      key={i}
                      onClick={() => handleNavigation(nav.href)}
                      className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-small text-white transition-colors"
                    >
                      {nav.label} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-white/5 rounded-2xl p-5">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <motion.div
                    className="w-2 h-2 bg-accent-primary rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-accent-primary rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-accent-primary rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }}
                  />
                </div>
                <span className="text-small text-white">{ar ? 'يفكر...' : 'Thinking...'}</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="shrink-0 px-4 lg:px-5 py-3 border-t border-white/10 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {suggestions.map((suggestion, index) => (
              <motion.button
                key={suggestion}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleSuggestionClick(suggestion)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 rounded-full text-small text-white transition-all whitespace-nowrap"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="shrink-0 p-4 lg:p-5 border-t border-white/10 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ar ? 'اسألني أي حاجة...' : 'Ask me anything...'}
            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 lg:px-6 py-3 lg:py-4 text-body text-white placeholder:text-white/50 focus:outline-none focus:border-white/40 transition-colors"
          />
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isTyping}
            size="icon"
            className="shrink-0"
            aria-label={ar ? 'إرسال' : 'Send'}
          >
            <Send className="w-5 h-5 text-white" />
          </Button>
        </div>
      </div>
    </Card>
  )

  // Dedicated /assistant page: always render the chat inline at near-full height
  if (isAssistantPage) {
    return (
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 h-[calc(100dvh-320px)] min-h-[540px]">
        {renderChatCard(true)}
      </div>
    )
  }

  return (
    <>
      {/* Floating Assistant Button */}
      <motion.div
        className="fixed bottom-20 lg:bottom-6 start-4 lg:start-6 z-50"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 200, delay: 1 }}
      >
        <div className="relative">
          {/* Keyboard shortcut tooltip */}
          <AnimatePresence>
            {showTooltip && !isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-3 py-2 glass-dark rounded-xl shadow-lg whitespace-nowrap"
              >                  <div className="flex items-center gap-2 text-small text-white">
                  <Keyboard className="w-4 h-4 text-white" />
                  <span>{ar ? 'اضغط' : 'Press'} <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-caption font-mono text-white">Ctrl+/</kbd> {ar ? 'لفتح المساعد' : 'to toggle'}</span>
                </div>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 glass-dark border-r border-b border-white/10 transform rotate-45 -mt-1" />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            ref={triggerRef}
            onClick={() => {
              setIsOpen(!isOpen)
              if (!isOpen) {
                localStorage.setItem('infogra-assistant-opened', 'true')
                setShowTooltip(false)
              }
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative group"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label={ar ? 'فتح المساعد الذكي' : 'Open AI Assistant'}
            aria-expanded={isOpen}
          >
            {/* Glow effect */}
            <motion.div
              className="absolute inset-0 rounded-full bg-accent-primary/30 blur-xl"
              animate={{
                scale: isHovered ? 1.3 : 1,
                opacity: isHovered ? 0.8 : 0.4
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Robot mascot */}
            <div className="relative w-[120px] h-[120px]">
              <GlobalAIRobot isHovered={isHovered} isActive={isOpen} size={120} onClick={() => setIsOpen(!isOpen)} />
            </div>

            {/* Notification dot */}
            {!isOpen && messages.length === 0 && (
              <motion.div
                className="absolute top-2 right-2 w-4 h-4 bg-accent-success rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Conversation Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-0 z-[79] bg-[#020919]/50 backdrop-blur-[10px]"
                onClick={() => setIsExpanded(false)}
              />
            )}
            {isExpanded ? (
              <div className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4 pointer-events-none">
                <motion.div
                  ref={panelRef}
                  key="expanded"
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 16 }}
                  transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                  className="pointer-events-auto relative h-full w-full sm:h-[min(94dvh,1100px)] sm:w-[min(96vw,1600px)] sm:max-w-[1600px]"
                  role="dialog"
                  aria-modal="true"
                  aria-label={ar ? 'محادثة المساعد الذكي' : 'AI Assistant Chat'}
                >
                  {renderChatCard(true)}
                </motion.div>
              </div>
            ) : (
              <motion.div
                ref={panelRef}
                key="compact"
                initial={{ opacity: 0, y: 20, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.92 }}
                transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                className="fixed bottom-36 lg:bottom-28 start-4 lg:start-6 z-50 w-[400px] max-w-[calc(100vw-32px)] pointer-events-auto"
                role="dialog"
                aria-modal="false"
                aria-label={ar ? 'محادثة المساعد الذكي' : 'AI Assistant Chat'}
              >
                {renderChatCard(false)}
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </>
  )
}
