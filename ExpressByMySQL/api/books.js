const express = require('express')
const router = express.Router()
const { Book, UserBook } = require('../models')
const { authenticate, requireRole, optionalAuth } = require('../middleware/auth')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

// 統一序列化：提供 author 別名以相容前端
function serializeBook(book) {
  const raw = typeof book.toJSON === 'function' ? book.toJSON() : book
  return {
    ...raw,
    author: raw.author_name
  }
}

// 修復檔案名稱編碼的函數
function fixFilename(filename) {
  try {
    // 嘗試修復編碼問題
    if (filename.includes('ã') || filename.includes('ä') || filename.includes('ç')) {
      // 這是一個編碼錯誤的檔案名稱，嘗試修復
      const buffer = Buffer.from(filename, 'latin1')
      return buffer.toString('utf8')
    }
    return filename
  } catch (error) {
    console.error('修復檔案名稱編碼錯誤:', error)
    return filename
  }
}

// 設定 multer 檔案上傳
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/ebooks')
    // 確保上傳目錄存在
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    // 使用時間戳和原始檔名來避免重複
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    // 確保原始檔名正確編碼
    const originalName = fixFilename(file.originalname)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(originalName))
  }
})

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    // 只允許 .md 檔案
    if (file.mimetype === 'text/markdown' || path.extname(file.originalname).toLowerCase() === '.md') {
      cb(null, true)
    } else {
      cb(new Error('只允許上傳 .md 檔案'), false)
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 限制檔案大小為 50MB
  }
})

// 取得所有書籍
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { Op } = require('sequelize')
    const whereClause = {}

    // 作者角色僅能看到自己上傳的書籍
    if (req.user && req.user.role === 'author') {
      whereClause.author_id = req.user.id
    }

    const books = await Book.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    })
    res.json({
      success: true,
      data: books.map(serializeBook),
      message: '成功取得所有書籍'
    })
  } catch (error) {
    console.error('取得書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '取得書籍時發生錯誤',
      error: error.message
    })
  }
})

// 檢查是否有管理權（作者只能管理自己的書，管理員可管理所有）
async function ensureManagePermission(req, book) {
  if (!req.user) return false
  if (req.user.role === 'admin') return true
  if (req.user.role === 'author' && book.author_id === req.user.id) return true
  return false
}

// 檢查是否有閱讀權限：
// - 管理員可讀
// - 作者可讀自己作品
// - 一般使用者需先將書加入個人書庫
async function ensureReadPermission(req, book) {
  if (!req.user) return false
  if (req.user.role === 'admin') return true
  if (req.user.role === 'author' && book.author_id === req.user.id) return true

  // 檢查是否在個人書庫
  const userBook = await UserBook.findOne({
    where: { user_id: req.user.id, book_id: book.id }
  })
  return !!userBook
}

// 取得電子書列表（分頁）
router.get('/ebooks', optionalAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, search = '', category = 'all' } = req.query
    const { Op } = require('sequelize')
    
    // 建立查詢條件
    const whereClause = { has_ebook: true }
      // 任何角色（包含作者）皆可瀏覽全站已上傳的電子書
    
    // 搜尋條件
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { author_name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ]
    }
    
    // 分類篩選
    if (category && category !== 'all') {
      whereClause.category = category
    }
    
    // 計算分頁
    const offset = (parseInt(page) - 1) * parseInt(pageSize)
    const limit = parseInt(pageSize)
    
    // 取得總數
    const total = await Book.count({ where: whereClause })
    const totalPages = Math.ceil(total / limit)
    
    // 取得電子書列表
    const ebooks = await Book.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      offset: offset,
      limit: limit
    })
    
    res.json({
      success: true,
      data: {
        data: ebooks.map(serializeBook),
        total: total,
        totalPages: totalPages,
        currentPage: parseInt(page),
        pageSize: limit
      },
      message: '成功取得電子書列表'
    })
  } catch (error) {
    console.error('取得電子書列表錯誤:', error)
    res.status(500).json({
      success: false,
      message: '取得電子書列表時發生錯誤',
      error: error.message
    })
  }
})

// 取得單一書籍
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const book = await Book.findByPk(id)
    
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    res.json({
      success: true,
      data: serializeBook(book),
      message: '成功取得書籍資料'
    })
  } catch (error) {
    console.error('取得書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '取得書籍時發生錯誤',
      error: error.message
    })
  }
})

// 新增書籍
router.post('/', authenticate, requireRole(['admin', 'author']), async (req, res) => {
  try {
    const { title, author, isbn, price, description, category } = req.body
    
    // 驗證必填欄位
    if (!title || !author) {
      return res.status(400).json({
        success: false,
        message: '標題和作者為必填欄位'
      })
    }
    
    const payload = {
      title,
      author_name: author,
      isbn,
      price,
      description,
      category
    }

    if (req.user.role === 'author') {
      payload.author_id = req.user.id
    } else if (req.body.author_id) {
      payload.author_id = req.body.author_id
    }

    const book = await Book.create(payload)
    
    res.status(201).json({
      success: true,
      data: serializeBook(book),
      message: '書籍新增成功'
    })
  } catch (error) {
    console.error('新增書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '新增書籍時發生錯誤',
      error: error.message
    })
  }
})

// 更新書籍
router.put('/:id', authenticate, requireRole(['admin', 'author']), async (req, res) => {
  try {
    const { id } = req.params
    const { title, author, isbn, price, description, category } = req.body
    
    // 檢查書籍是否存在
    const book = await Book.findByPk(id)
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    // 權限檢查
    const canManage = await ensureManagePermission(req, book)
    if (!canManage) {
      return res.status(403).json({ success: false, message: '權限不足，無法管理此書籍' })
    }

    // 更新書籍
    await book.update({
      title,
      author_name: author,
      isbn,
      price,
      description,
      category
    })
    
    res.json({
      success: true,
      data: serializeBook(book),
      message: '書籍更新成功'
    })
  } catch (error) {
    console.error('更新書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '更新書籍時發生錯誤',
      error: error.message
    })
  }
})

// 刪除書籍
router.delete('/:id', authenticate, requireRole(['admin', 'author']), async (req, res) => {
  const { sequelize } = require('../models')
  const transaction = await sequelize.transaction()
  try {
    const { id } = req.params
    
    // 檢查書籍是否存在
    const book = await Book.findByPk(id, { transaction })
    if (!book) {
      await transaction.rollback()
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    // 權限檢查
    const canManage = await ensureManagePermission(req, book)
    if (!canManage) {
      await transaction.rollback()
      return res.status(403).json({ success: false, message: '權限不足，無法刪除此書籍' })
    }

    // 如果有電子書檔案，刪除檔案（檔案系統操作不納入交易）
    try {
      if (book.ebook_file && fs.existsSync(book.ebook_file)) {
        fs.unlinkSync(book.ebook_file)
      }
    } catch (fileErr) {
      console.warn('刪除電子書檔案時發生問題（將忽略）:', fileErr.message)
    }
    
    // 先刪除關聯的用戶書庫資料，避免外鍵限制
    await UserBook.destroy({ where: { book_id: id }, transaction })

    // 刪除書籍
    await book.destroy({ transaction })

    await transaction.commit()
    res.json({
      success: true,
      message: '書籍刪除成功'
    })
  } catch (error) {
    await transaction.rollback()
    console.error('刪除書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '刪除書籍時發生錯誤',
      error: error.message
    })
  }
})

// 搜尋書籍
router.get('/search/:keyword', optionalAuth, async (req, res) => {
  try {
    const { keyword } = req.params
    const { Op } = require('sequelize')
    
    const whereClause = {
      [Op.or]: [
        { title: { [Op.like]: `%${keyword}%` } },
        { author_name: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } }
      ]
    }

    // 作者角色僅能搜尋自己上傳的書籍
    if (req.user && req.user.role === 'author') {
      whereClause.author_id = req.user.id
    }

    const books = await Book.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    })
    
    res.json({
      success: true,
      data: books.map(serializeBook),
      message: `搜尋 "${keyword}" 的結果`
    })
  } catch (error) {
    console.error('搜尋書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '搜尋書籍時發生錯誤',
      error: error.message
    })
  }
})

// 依分類取得書籍
router.get('/category/:category', optionalAuth, async (req, res) => {
  try {
    const { category } = req.params
    
    const whereClause = { category }

    // 作者角色僅能看到自己上傳的書籍
    if (req.user && req.user.role === 'author') {
      whereClause.author_id = req.user.id
    }

    const books = await Book.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    })
    
    res.json({
      success: true,
      data: books.map(serializeBook),
      message: `分類 "${category}" 的書籍`
    })
  } catch (error) {
    console.error('取得分類書籍錯誤:', error)
    res.status(500).json({
      success: false,
      message: '取得分類書籍時發生錯誤',
      error: error.message
    })
  }
})

// 上傳電子書檔案
router.post('/:id/upload-ebook', authenticate, requireRole(['admin', 'author']), upload.single('ebook'), async (req, res) => {
  try {
    const { id } = req.params
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '請選擇要上傳的電子書檔案'
      })
    }
    
    // 檢查書籍是否存在
    const book = await Book.findByPk(id)
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    // 權限檢查
    const canManage = await ensureManagePermission(req, book)
    if (!canManage) {
      return res.status(403).json({ success: false, message: '權限不足，無法上傳此書籍的電子書' })
    }

    // 如果已有電子書檔案，刪除舊檔案
    if (book.ebook_file && fs.existsSync(book.ebook_file)) {
      fs.unlinkSync(book.ebook_file)
    }
    
    // 正確處理檔案名稱編碼
    const originalName = fixFilename(req.file.originalname)
    
    // 更新書籍的電子書資訊
    await book.update({
      ebook_file: req.file.path,
      ebook_filename: originalName,
      ebook_size: req.file.size,
      has_ebook: true
    })
    
    res.json({
      success: true,
      data: {
        filename: originalName,
        size: req.file.size,
        path: req.file.path
      },
      message: '電子書上傳成功'
    })
  } catch (error) {
    console.error('上傳電子書錯誤:', error)
    res.status(500).json({
      success: false,
      message: '上傳電子書時發生錯誤',
      error: error.message
    })
  }
})

// 下載電子書檔案（需登入且具閱讀權限）
router.get('/:id/download-ebook', authenticate, async (req, res) => {
  try {
    const { id } = req.params
    
    const book = await Book.findByPk(id)
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    if (!book.has_ebook || !book.ebook_file) {
      return res.status(404).json({
        success: false,
        message: '該書籍沒有電子書檔案'
      })
    }
    
    if (!fs.existsSync(book.ebook_file)) {
      return res.status(404).json({
        success: false,
        message: '電子書檔案不存在'
      })
    }
    
    // 權限檢查
    const canRead = await ensureReadPermission(req, book)
    if (!canRead) {
      return res.status(403).json({ success: false, message: '權限不足，請先將此書加入您的書庫' })
    }
    
    // 確保檔案名稱正確編碼
    const filename = book.ebook_filename || path.basename(book.ebook_file)
    
    res.download(book.ebook_file, filename)
  } catch (error) {
    console.error('下載電子書錯誤:', error)
    res.status(500).json({
      success: false,
      message: '下載電子書時發生錯誤',
      error: error.message
    })
  }
})

// 取得電子書內容（用於閱讀，需登入且具閱讀權限）
router.get('/:id/read-ebook', authenticate, async (req, res) => {
  try {
    const { id } = req.params
    
    const book = await Book.findByPk(id)
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    if (!book.has_ebook || !book.ebook_file) {
      return res.status(404).json({
        success: false,
        message: '該書籍沒有電子書檔案'
      })
    }
    
    if (!fs.existsSync(book.ebook_file)) {
      return res.status(404).json({
        success: false,
        message: '電子書檔案不存在'
      })
    }
    
    // 權限檢查
    const canRead = await ensureReadPermission(req, book)
    if (!canRead) {
      return res.status(403).json({ success: false, message: '權限不足，請先將此書加入您的書庫' })
    }
    
    // 讀取檔案內容
    const content = fs.readFileSync(book.ebook_file, 'utf8')
    
    res.json({
      success: true,
      data: {
        title: book.title,
        author: book.author_name,
        filename: book.ebook_filename,
        size: book.ebook_size,
        content: content
      },
      message: '成功取得電子書內容'
    })
  } catch (error) {
    console.error('讀取電子書錯誤:', error)
    res.status(500).json({
      success: false,
      message: '讀取電子書時發生錯誤',
      error: error.message
    })
  }
})

// 刪除電子書檔案
router.delete('/:id/delete-ebook', authenticate, requireRole(['admin', 'author']), async (req, res) => {
  try {
    const { id } = req.params
    
    const book = await Book.findByPk(id)
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    // 權限檢查
    const canManage = await ensureManagePermission(req, book)
    if (!canManage) {
      return res.status(403).json({ success: false, message: '權限不足，無法刪除此書籍的電子書' })
    }
    
    if (!book.has_ebook || !book.ebook_file) {
      return res.status(404).json({
        success: false,
        message: '該書籍沒有電子書檔案'
      })
    }
    
    // 刪除檔案
    if (fs.existsSync(book.ebook_file)) {
      fs.unlinkSync(book.ebook_file)
    }
    
    // 更新書籍資訊
    await book.update({
      ebook_file: null,
      ebook_filename: null,
      ebook_size: null,
      has_ebook: false
    })
    
    res.json({
      success: true,
      message: '電子書檔案刪除成功'
    })
  } catch (error) {
    console.error('刪除電子書錯誤:', error)
    res.status(500).json({
      success: false,
      message: '刪除電子書時發生錯誤',
      error: error.message
    })
  }
})

// 更新電子書內容
router.put('/:id/update-content', authenticate, requireRole(['admin', 'author']), async (req, res) => {
  try {
    const { id } = req.params
    const { content } = req.body
    
    if (!content) {
      return res.status(400).json({
        success: false,
        message: '內容不能為空'
      })
    }
    
    const book = await Book.findByPk(id)
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '找不到該書籍'
      })
    }
    
    // 權限檢查
    const canManage = await ensureManagePermission(req, book)
    if (!canManage) {
      return res.status(403).json({ success: false, message: '權限不足，無法更新此書籍的電子書內容' })
    }

    if (!book.has_ebook || !book.ebook_file) {
      return res.status(404).json({
        success: false,
        message: '該書籍沒有電子書檔案'
      })
    }
    
    // 檢查檔案是否存在
    if (!fs.existsSync(book.ebook_file)) {
      return res.status(404).json({
        success: false,
        message: '電子書檔案不存在'
      })
    }
    
    // 寫入新的內容到檔案
    fs.writeFileSync(book.ebook_file, content, 'utf8')
    
    // 更新檔案大小
    const stats = fs.statSync(book.ebook_file)
    await book.update({
      ebook_size: stats.size
    })
    
    res.json({
      success: true,
      data: {
        title: book.title,
        author: book.author_name,
        filename: book.ebook_filename,
        size: stats.size,
        content: content
      },
      message: '電子書內容更新成功'
    })
  } catch (error) {
    console.error('更新電子書內容錯誤:', error)
    res.status(500).json({
      success: false,
      message: '更新電子書內容時發生錯誤',
      error: error.message
    })
  }
})

module.exports = router 