const { Book } = require('./models')

async function checkDatabase() {
  try {
    console.log('🔍 檢查資料庫狀態...')
    
    // 取得所有書籍
    const allBooks = await Book.findAll()
    console.log(`📚 總書籍數：${allBooks.length}`)
    
    // 檢查有電子書的書籍
    const booksWithEbook = await Book.findAll({
      where: { has_ebook: true }
    })
    console.log(`📖 有電子書的書籍數：${booksWithEbook.length}`)
    
    // 顯示每本書的狀態
    allBooks.forEach(book => {
      console.log(`ID: ${book.id}, 標題: ${book.title}, 有電子書: ${book.has_ebook}`)
    })
    
    console.log('✅ 資料庫檢查完成！')
    
  } catch (error) {
    console.error('❌ 檢查資料庫失敗:', error)
  } finally {
    process.exit(0)
  }
}

// 執行檢查
checkDatabase() 