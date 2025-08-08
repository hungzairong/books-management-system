# 中文檔案名稱編碼問題修復

## 問題描述

當上傳包含中文字符的檔案名稱時，可能會出現編碼問題，導致檔案名稱顯示為亂碼，例如：
- 原始檔名：`高武世界：卡比巴拉君的無敵之路.txt`
- 顯示為：`æ­¦ä¸çåï¼å¡æ¯å·´æçççæµä¹è·¯ã.txt`

## 解決方案

### 1. 修復現有資料

執行以下命令來修復資料庫中現有的編碼問題：

```bash
node fix-existing-data.js
```

### 2. 修復資料庫字符集

執行以下命令來更新資料庫字符集：

```bash
node fix-encoding.js
```

### 3. API 層面修復

已經在 `api/books.js` 中添加了 `fixFilename` 函數來自動修復檔案名稱編碼問題。

## 修復內容

### 資料庫配置更新
- 添加了 `utf8mb4` 字符集支援
- 更新了所有文字欄位的字符集

### API 修復
- 在檔案上傳時自動修復編碼問題
- 在檔案下載時確保正確的檔案名稱
- 添加了編碼檢測和修復邏輯

### 修復函數說明

```javascript
function fixFilename(filename) {
  try {
    // 檢測是否為編碼錯誤的檔案名稱
    if (filename.includes('ã') || filename.includes('ä') || filename.includes('ç')) {
      // 從 latin1 轉換為 utf8
      const buffer = Buffer.from(filename, 'latin1')
      return buffer.toString('utf8')
    }
    return filename
  } catch (error) {
    console.error('修復檔案名稱編碼錯誤:', error)
    return filename
  }
}
```

## 測試

執行測試腳本來驗證修復功能：

```bash
node test-encoding.js
```

## 預防措施

1. **前端上傳**：確保前端使用正確的編碼格式
2. **後端處理**：使用 `fixFilename` 函數處理所有檔案名稱
3. **資料庫設定**：使用 `utf8mb4` 字符集

## 注意事項

- 修復後，新的上傳檔案將不會再出現編碼問題
- 現有資料需要執行修復腳本來更新
- 建議在修復前備份資料庫

## 相關檔案

- `api/books.js` - 主要的 API 修復
- `config/config.json` - 資料庫配置更新
- `fix-existing-data.js` - 修復現有資料
- `fix-encoding.js` - 修復資料庫字符集
- `test-encoding.js` - 測試修復功能 