const express = require('express')
const router = express.Router()

// 引入路由模組
const booksRoutes = require('./books')
const auditRoutes = require('./audit')
const authRoutes = require('./auth')
const userBooksRoutes = require('./userBooks')

// API 路由設定
router.use('/books', booksRoutes)
router.use('/audit', auditRoutes)
router.use('/auth', authRoutes)
router.use('/user-books', userBooksRoutes)

// API 首頁
router.get('/', (req, res) => {
  res.json({
    message: '歡迎使用 Express MySQL API',
    version: '1.0.0',
    endpoints: {
      books: '/api/books',
      audit: '/api/audit',
      auth: '/api/auth',
      userBooks: '/api/user-books'
    }
  })
})

module.exports = router 