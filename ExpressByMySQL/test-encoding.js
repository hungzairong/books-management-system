// 測試編碼修復功能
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

// 測試案例
const testCases = [
  'æ­¦ä¸çåï¼å¡æ¯å·´æçççæµä¹è·¯ã.txt',
  '高武世界：卡比巴拉君的無敵之路.txt',
  'test.txt',
  'æ­¦ä¸çåï¼å¡æ¯å·´æçççæµä¹è·¯ã.txt'
]

console.log('測試編碼修復功能:')
console.log('=' * 50)

testCases.forEach((filename, index) => {
  const fixed = fixFilename(filename)
  console.log(`測試案例 ${index + 1}:`)
  console.log(`原始: ${filename}`)
  console.log(`修復後: ${fixed}`)
  console.log('---')
})

console.log('測試完成！') 