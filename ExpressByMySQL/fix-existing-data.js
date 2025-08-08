const { Sequelize } = require('sequelize')
const config = require('./config/config.json')

// 修復檔案名稱編碼的函數
function fixFilename(filename) {
  try {
    // 嘗試修復編碼問題
    if (filename && (filename.includes('ã') || filename.includes('ä') || filename.includes('ç'))) {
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

async function fixExistingData() {
  const sequelize = new Sequelize(config.development)
  
  try {
    console.log('開始修復現有資料的編碼問題...')
    
    // 取得所有有電子書的書籍
    const books = await sequelize.query(
      'SELECT id, ebook_filename FROM books WHERE has_ebook = 1 AND ebook_filename IS NOT NULL',
      { type: Sequelize.QueryTypes.SELECT }
    )
    
    console.log(`找到 ${books.length} 本有電子書的書籍`)
    
    let fixedCount = 0
    for (const book of books) {
      const originalFilename = book.ebook_filename
      const fixedFilename = fixFilename(originalFilename)
      
      if (originalFilename !== fixedFilename) {
        console.log(`修復書籍 ID ${book.id}:`)
        console.log(`  原始檔名: ${originalFilename}`)
        console.log(`  修復後檔名: ${fixedFilename}`)
        
        // 更新資料庫
        await sequelize.query(
          'UPDATE books SET ebook_filename = ? WHERE id = ?',
          {
            replacements: [fixedFilename, book.id],
            type: Sequelize.QueryTypes.UPDATE
          }
        )
        
        fixedCount++
        console.log('  ✓ 已更新')
      }
    }
    
    console.log(`\n修復完成！共修復了 ${fixedCount} 個檔案名稱`)
    
  } catch (error) {
    console.error('修復資料時發生錯誤:', error)
  } finally {
    await sequelize.close()
  }
}

// 執行修復
fixExistingData() 