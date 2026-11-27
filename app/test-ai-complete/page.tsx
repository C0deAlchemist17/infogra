'use client'

import { useState, useRef, useEffect } from 'react'
import { useAIAssistant } from '@/providers/AIAssistantProvider'

export default function TestAICompletePage() {
  const { sendMessage, messages, isTyping, clearChat } = useAIAssistant()
  const [testInput, setTestInput] = useState('')
  const [testResults, setTestResults] = useState<{ test: string; category: string; passed: boolean; response: string }[]>([])
  const messagesRef = useRef(messages)

  // Keep ref in sync with messages
  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const comprehensiveTests = [
    // English Tests
    { id: 'en-1', test: 'Hello', category: 'Greeting' },
    { id: 'en-2', test: 'Thanks', category: 'Thanks' },
    { id: 'en-3', test: 'gaming laptop', category: 'Product Search (Coming Soon)' },
    { id: 'en-4', test: 'laptop under 20000', category: 'Budget (Coming Soon)' },
    { id: 'en-5', test: 'compare rtx 4090 vs rtx 4080', category: 'Comparison (Coming Soon)' },
    { id: 'en-6', test: 'web development', category: 'Services' },
    { id: 'en-7', test: 'about infogra', category: 'About' },
    { id: 'en-8', test: 'build pc', category: 'Build PC (Coming Soon)' },
    { id: 'en-9', test: 'contact', category: 'Contact' },
    { id: 'en-10', test: 'help', category: 'Help' },
    { id: 'en-11', test: 'rtx4090 specs', category: 'Technical' },
    { id: 'en-12', test: 'store', category: 'Navigation (Coming Soon)' },
    
    // Arabic Tests
    { id: 'ar-1', test: 'مرحبا', category: 'Greeting (Arabic)' },
    { id: 'ar-2', test: 'شكرا', category: 'Thanks (Arabic)' },
    { id: 'ar-3', test: 'لابتوب', category: 'Product Search (Arabic - Coming Soon)' },
    { id: 'ar-4', test: 'لابتوب تحت 20000', category: 'Budget (Arabic - Coming Soon)' },
    { id: 'ar-5', test: 'مقارنة rtx 4090 و rtx 4080', category: 'Comparison (Arabic - Coming Soon)' },
    { id: 'ar-6', test: 'تطوير مواقع', category: 'Services (Arabic)' },
    { id: 'ar-7', test: 'عن infogra', category: 'About (Arabic)' },
    { id: 'ar-8', test: 'بناء pc', category: 'Build PC (Arabic - Coming Soon)' },
    { id: 'ar-9', test: 'تواصل', category: 'Contact (Arabic)' },
    { id: 'ar-10', test: 'ساعدني', category: 'Help (Arabic)' },
    { id: 'ar-11', test: 'ازيك', category: 'Egyptian Slang' },
    { id: 'ar-12', test: 'تمام', category: 'Egyptian Slang' },
  ]

  const runComprehensiveTest = async () => {
    setTestResults([])
    clearChat()
    
    // Wait for clear to take effect
    await new Promise(resolve => setTimeout(resolve, 500))
    
    for (const test of comprehensiveTests) {
      await new Promise(resolve => setTimeout(resolve, 1000)) // Wait between tests
      
      // Send message
      sendMessage(test.test)
      
      // Wait for response using the ref to get fresh state
      await new Promise<void>(resolve => {
        const checkInterval = setInterval(() => {
          const currentMessages = messagesRef.current
          const lastMessage = currentMessages[currentMessages.length - 1]
          
          // Check if we have an assistant response after the user message
          if (lastMessage && lastMessage.role === 'assistant' && lastMessage.content.length > 0) {
            clearInterval(checkInterval)
            resolve()
          }
        }, 100)
        
        // Timeout after 5 seconds
        setTimeout(() => {
          clearInterval(checkInterval)
          resolve()
        }, 5000)
      })
      
      // Get the last message from ref
      const currentMessages = messagesRef.current
      const lastMessage = currentMessages[currentMessages.length - 1]
      const passed = lastMessage && lastMessage.role === 'assistant' && lastMessage.content.length > 0
      
      setTestResults(prev => [...prev, {
        test: test.test,
        category: test.category,
        passed,
        response: lastMessage?.content || 'No response'
      }])
    }
  }

  const runSingleTest = (test: string) => {
    setTestInput(test)
    sendMessage(test)
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">🧪 World-Class AI Assistant Test Suite</h1>
        
        <div className="mb-8 flex gap-4">
          <button
            onClick={runComprehensiveTest}
            disabled={isTyping}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
          >
            Run Full Test Suite (24 Tests)
          </button>
          <button
            onClick={clearChat}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Clear Chat
          </button>
        </div>

        {/* Test Results */}
        {testResults.length > 0 && (
          <div className="mb-8 p-6 bg-white/10 rounded-xl">
            <h2 className="text-2xl font-semibold mb-4">Test Results</h2>
            <div className="space-y-2">
              {testResults.map((result, index) => (
                <div key={index} className={`p-3 rounded-lg ${result.passed ? 'bg-green-500/20 border border-green-500/50' : 'bg-red-500/20 border border-red-500/50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{result.test}</span>
                    <span className="text-sm text-white/60">{result.category}</span>
                    <span className={`text-sm font-bold ${result.passed ? 'text-green-400' : 'text-red-400'}`}>
                      {result.passed ? '✅ PASS' : '❌ FAIL'}
                    </span>
                  </div>
                  <div className="text-sm text-white/70 truncate">{result.response.substring(0, 100)}...</div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-lg">
                Passed: {testResults.filter(r => r.passed).length} / {testResults.length} 
                ({((testResults.filter(r => r.passed).length / testResults.length) * 100).toFixed(1)}%)
              </p>
            </div>
          </div>
        )}

        {/* Quick Test */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Quick Test</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  runSingleTest(testInput)
                }
              }}
              placeholder="Type a test message..."
              className="flex-1 p-3 bg-white/10 border border-white/20 rounded-lg text-white"
            />
            <button
              onClick={() => runSingleTest(testInput)}
              disabled={isTyping}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>

        {/* Conversation History */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Conversation History</h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`p-4 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-600 ml-auto max-w-[70%]'
                    : 'bg-white/10 mr-auto max-w-[70%]'
                }`}
              >
                <div className="text-sm font-semibold mb-2">
                  {message.role === 'user' ? 'You' : 'AI Assistant'}
                </div>
                <div className="whitespace-pre-wrap">{message.content}</div>
                {message.products && message.products.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {message.products.map((product) => (
                      <div key={product.id} className="p-2 bg-white/10 rounded">
                        <div className="font-semibold">{product.name}</div>
                        <div className="text-sm">EGP {product.price.toLocaleString()}</div>
                        <div className="text-xs text-gray-300">{product.reason}</div>
                      </div>
                    ))}
                  </div>
                )}
                {message.services && message.services.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {message.services.map((service) => (
                      <div key={service.id} className="p-2 bg-white/10 rounded">
                        <div className="font-semibold">{service.name}</div>
                        <div className="text-sm">{service.description}</div>
                      </div>
                    ))}
                  </div>
                )}
                {message.navigation && message.navigation.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {message.navigation.map((nav, i) => (
                      <button
                        key={i}
                        onClick={() => window.location.href = nav.href}
                        className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-sm"
                      >
                        {nav.label}
                      </button>
                    ))}
                  </div>
                )}
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {message.suggestions.map((suggestion, i) => (
                      <button
                        key={i}
                        onClick={() => runSingleTest(suggestion)}
                        className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-sm"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="p-4 bg-white/10 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200" />
                  </div>
                  <span>AI is thinking...</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
