const express = require('express')
const methodOverride = require('method-override')
const path = require('path')
const cors = require('cors')
const app = express()
const PORT = process.env.PORT || 3000

// 引入 API 路由模組
const apiRoutes = require('./api/index')

// 設定 CORS 中間件
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.FRONTEND_URL] 
    : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true
}))

// 中間件設定
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(methodOverride('_method'))

// 靜態檔案
app.use(express.static(path.join(__dirname, 'public')))

// API 路由設定
app.use('/api', apiRoutes)

// API 首頁
app.get('/', (req, res) => {
  res.json({
    message: 'Express MySQL API 服務器',
    version: '1.0.0',
    endpoints: {
      books: '/api/books'
    }
  })
})

// 404 錯誤處理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API 端點未找到'
  })
})

// 錯誤處理中間件
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    success: false,
    message: '伺服器錯誤',
    error: err.message
  })
})

app.listen(PORT, () => {
  console.log(`🚀 API 服務器正在運行於 http://localhost:${PORT}`)
  console.log(`�� API 路由: /api`)
})