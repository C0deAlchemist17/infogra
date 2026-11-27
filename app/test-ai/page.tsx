'use client'

import { useState } from 'react'
import { useAIAssistant } from '@/providers/AIAssistantProvider'

export default function TestAIPage() {
  const { sendMessage, messages, isTyping, clearChat } = useAIAssistant()
  const [testInput, setTestInput] = useState('')

  const predefinedTests = [
    // English
    'Hello',
    'Thanks',
    'gaming laptop',
    'laptop under 20000',
    'compare rtx 4090 vs rtx 4080',
    'web development',
    'about infogra',
    'build pc',
    'contact',
    'help',
    'rtx4090 specs',
    'store',
    // Arabic
    'مرحبا',
    'شكرا',
    'لابتوب',
    'لابتوب تحت 20000',
    'مقارنة rtx 4090 و rtx 4080',
    'تطوير مواقع',
    'عن infogra',
    'بناء pc',
    'تواصل',
    'ساعدني',
    'ازيك',
    'تمام',
    'يا بطل',
  ]

  const handleTest = (test: string) => {
    setTestInput(test)
    sendMessage(test)
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">AI Assistant Test Suite</h1>
        
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Predefined Tests</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {predefinedTests.map((test, index) => (
              <button
                key={index}
                onClick={() => handleTest(test)}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
              >
                {test}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Custom Test</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sendMessage(testInput)
                }
              }}
              placeholder="Type your test message..."
              className="flex-1 p-3 bg-white/10 border border-white/20 rounded-lg text-white"
            />
            <button
              onClick={() => sendMessage(testInput)}
              disabled={isTyping}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Send
            </button>
            <button
              onClick={clearChat}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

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
                        onClick={() => handleTest(suggestion)}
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
