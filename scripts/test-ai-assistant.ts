/**
 * AI Assistant Test Suite
 * Comprehensive testing for INFOGRA AI Assistant
 * Tests both English and Arabic responses with various scenarios
 */

import { generateResponse, getPageType } from '../lib/ai/conversation-service'

// Test cases
const testCases = [
  // English Tests
  {
    language: 'en',
    category: 'Greeting',
    tests: [
      'hi',
      'hello',
      'hey',
      'what\'s up',
    ]
  },
  {
    language: 'en',
    category: 'Thanks',
    tests: [
      'thanks',
      'thank you',
      'thank you so much',
    ]
  },
  {
    language: 'en',
    category: 'Product Search',
    tests: [
      'laptop',
      'gaming laptop',
      'rtx 4090',
      'monitor',
      'keyboard',
      'mouse',
      'gpu',
      'cpu',
      'ram',
      'ssd',
    ]
  },
  {
    language: 'en',
    category: 'Budget Queries',
    tests: [
      'laptop under 20000',
      'budget 15000',
      'cheap gaming pc',
      'best laptop under 30000',
    ]
  },
  {
    language: 'en',
    category: 'Comparisons',
    tests: [
      'compare rtx 4090 vs rtx 4080',
      'which is better rtx or radeon',
      'best gaming laptop',
    ]
  },
  {
    language: 'en',
    category: 'Services',
    tests: [
      'web development',
      'mobile app',
      'ui design',
      'branding',
      'ai solutions',
      'ecommerce',
    ]
  },
  {
    language: 'en',
    category: 'About INFOGRA',
    tests: [
      'about infogra',
      'who are you',
      'what is infogra',
      'tell me about your company',
    ]
  },
  {
    language: 'en',
    category: 'Build PC',
    tests: [
      'build pc',
      'custom pc',
      'pc builder',
      'build gaming pc',
    ]
  },
  {
    language: 'en',
    category: 'Contact',
    tests: [
      'contact',
      'whatsapp',
      'reach you',
      'how to contact',
    ]
  },
  {
    language: 'en',
    category: 'Help',
    tests: [
      'help',
      'what can you do',
      'assist me',
    ]
  },
  {
    language: 'en',
    category: 'Technical Specs',
    tests: [
      'rtx4090 specs',
      'i9-14900k',
      'ddr5 ram',
      'nvme ssd',
    ]
  },
  {
    language: 'en',
    category: 'Navigation',
    tests: [
      'store',
      'services',
      'projects',
      'contact',
      'faq',
    ]
  },
  
  // Arabic Tests
  {
    language: 'ar',
    category: 'Greeting (Egyptian)',
    tests: [
      'مرحبا',
      'اهلا',
      'ازيك',
      'عامل ايه',
      'يا هلا',
      'صباح الخير',
      'مساء الخير',
      'أهلاً وسهلاً',
      'يا باشا',
      'يا معلم',
    ]
  },
  {
    language: 'ar',
    category: 'Thanks (Egyptian)',
    tests: [
      'شكرا',
      'مشكور',
      'ألف شكر',
      'الله يخليك',
      'ربنا يخليك',
      'مستنيش',
    ]
  },
  {
    language: 'ar',
    category: 'Product Search (Arabic)',
    tests: [
      'لابتوب',
      'جهاز',
      'شاشة',
      'كيبورد',
      'ماوس',
      'كرت شاشة',
      'بروسسور',
      'رام',
      'جرافيكس',
      'مونيتور',
    ]
  },
  {
    language: 'ar',
    category: 'Budget Queries (Arabic)',
    tests: [
      'لابتوب تحت 20000',
      'ميزانية 15000',
      'جهاز رخيص',
      'أفضل لابتوب تحت 30000',
      'بكم',
      'كام',
    ]
  },
  {
    language: 'ar',
    category: 'Comparisons (Arabic)',
    tests: [
      'مقارنة rtx 4090 و rtx 4080',
      'أيه أحسن rtx ولا radeon',
      'أفضل لابتوب جيمنج',
    ]
  },
  {
    language: 'ar',
    category: 'Services (Arabic)',
    tests: [
      'تطوير مواقع',
      'تطبيق جوال',
      'تصميم',
      'هوية تجارية',
      'ذكاء اصطناعي',
      'متجر إلكتروني',
    ]
  },
  {
    language: 'ar',
    category: 'About INFOGRA (Arabic)',
    tests: [
      'عن infogra',
      'مين انتم',
      'ايه هي infogra',
      'اعرف عنكم',
    ]
  },
  {
    language: 'ar',
    category: 'Build PC (Arabic)',
    tests: [
      'بناء pc',
      'تجميع جهاز',
      'تجميعة',
      'ابني جهاز',
    ]
  },
  {
    language: 'ar',
    category: 'Contact (Arabic)',
    tests: [
      'تواصل',
      'واتساب',
      'كلمني',
      'اتصل',
      'راسل',
    ]
  },
  {
    language: 'ar',
    category: 'Help (Arabic)',
    tests: [
      'ساعدني',
      'عايز',
      'محتاج',
      'قولي',
      'دلني',
      'استخدمني',
    ]
  },
  {
    language: 'ar',
    category: 'Technical Specs (Arabic)',
    tests: [
      'rtx4090 مواصفات',
      'i9-14900k',
      'ddr5',
      'nvme',
    ]
  },
  {
    language: 'ar',
    category: 'Navigation (Arabic)',
    tests: [
      'المتجر',
      'الخدمات',
      'المشاريع',
      'تواصل',
      'الأسئلة',
    ]
  },
  {
    language: 'ar',
    category: 'Egyptian Slang',
    tests: [
      'تمام',
      'يا بطل',
      'جامد',
      'تحفة',
      'كلام',
      'بص',
      'يا سيدي',
      'يا باشا',
      'حبيبي',
      'معلش',
      'يا سلام',
      'يا دنا',
    ]
  },
]

// Test runner
async function runTests() {
  console.log('🚀 Starting AI Assistant Test Suite...\n')
  console.log('=' .repeat(80))
  
  let totalTests = 0
  let passedTests = 0
  let failedTests = 0
  
  for (const testCase of testCases) {
    console.log(`\n📂 Category: ${testCase.category} (${testCase.language.toUpperCase()})`)
    console.log('-'.repeat(80))
    
    for (const test of testCase.tests) {
      totalTests++
      try {
        const result = await generateResponse(
          test,
          'home',
          testCase.language as 'en' | 'ar',
          {
            language: testCase.language as 'en' | 'ar',
            budget: undefined,
            interests: [],
            viewedProducts: [],
            conversationCount: 0,
          }
        )
        
        // Validate response
        const hasResponse = result.response && result.response.length > 0
        const hasSuggestions = result.suggestions && result.suggestions.length > 0
        const correctLanguage = testCase.language === 'ar' 
          ? /[\u0600-\u06FF]/.test(result.response)
          : !/[\u0600-\u06FF]/.test(result.response)
        
        if (hasResponse && hasSuggestions && correctLanguage) {
          passedTests++
          console.log(`✅ PASS: "${test}"`)
          console.log(`   Response preview: ${result.response.substring(0, 100)}...`)
          console.log(`   Suggestions: ${result.suggestions.slice(0, 2).join(', ')}`)
        } else {
          failedTests++
          console.log(`❌ FAIL: "${test}"`)
          if (!hasResponse) console.log(`   Missing response`)
          if (!hasSuggestions) console.log(`   Missing suggestions`)
          if (!correctLanguage) console.log(`   Wrong language detected`)
        }
      } catch (error) {
        failedTests++
        console.log(`❌ ERROR: "${test}"`)
        console.log(`   Error: ${error}`)
      }
    }
  }
  
  console.log('\n' + '='.repeat(80))
  console.log('\n📊 Test Results:')
  console.log(`   Total Tests: ${totalTests}`)
  console.log(`   ✅ Passed: ${passedTests} (${((passedTests/totalTests)*100).toFixed(1)}%)`)
  console.log(`   ❌ Failed: ${failedTests} (${((failedTests/totalTests)*100).toFixed(1)}%)`)
  console.log('\n' + '='.repeat(80))
  
  if (failedTests === 0) {
    console.log('\n🎉 All tests passed! The AI assistant is world-class!\n')
  } else {
    console.log('\n⚠️  Some tests failed. Review the failures above.\n')
  }
}

// Run tests
runTests().catch(console.error)
