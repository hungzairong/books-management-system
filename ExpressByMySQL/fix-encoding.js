const { Sequelize } = require('sequelize')
const config = require('./config/config.json')

async function fixEncoding() {
  const sequelize = new Sequelize(config.development)
  
  try {
    console.log('開始修復資料庫編碼...')
    
    // 更新資料庫字符集
    await sequelize.query('ALTER DATABASE books CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    console.log('✓ 資料庫字符集已更新為 utf8mb4')
    
    // 更新 books 表的字符集
    await sequelize.query('ALTER TABLE books CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    console.log('✓ books 表字符集已更新為 utf8mb4')
    
    // 更新特定欄位的字符集
    await sequelize.query('ALTER TABLE books MODIFY title VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    await sequelize.query('ALTER TABLE books MODIFY author VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    await sequelize.query('ALTER TABLE books MODIFY description TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    await sequelize.query('ALTER TABLE books MODIFY category VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    await sequelize.query('ALTER TABLE books MODIFY ebook_filename VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
    console.log('✓ 所有文字欄位字符集已更新為 utf8mb4')
    
    console.log('資料庫編碼修復完成！')
    
  } catch (error) {
    console.error('修復編碼時發生錯誤:', error)
  } finally {
    await sequelize.close()
  }
}

// 執行修復
fixEncoding() 