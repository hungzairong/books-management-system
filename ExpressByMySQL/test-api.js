const fetch = require('node-fetch')

async function testAPI() {
  try {
    console.log('🧪 測試 API 端點...')
    
    // 測試電子書列表 API
    const response = await fetch('http://localhost:3000/api/books/ebooks')
    const data = await response.json()
    
    console.log('📖 電子書列表 API 回應：')
    console.log(JSON.stringify(data, null, 2))
    
    if (data.success) {
      console.log(`✅ API 正常，找到 ${data.data.total} 本電子書`)
    } else {
      console.log('❌ API 錯誤：', data.message)
    }
    
  } catch (error) {
    console.error('❌ 測試失敗：', error.message)
  }
}

// 執行測試
testAPI() 