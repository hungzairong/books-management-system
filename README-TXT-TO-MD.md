# TXT 到 Markdown 轉換器

## 📚 功能介紹

這是一個專門為小說 TXT 文件設計的 Markdown 轉換器，能夠自動：

- 🔍 **智能章節識別**：自動識別各種章節標題格式
- 📋 **自動生成目錄**：創建帶錨點的目錄
- 📖 **格式化內容**：清理文本格式，優化段落結構
- 🎨 **美化輸出**：生成可直接上架的漂亮 Markdown 文件

## 🚀 快速開始

### 單文件轉換

```bash
# 基本用法
node txt-to-md-converter.js novel.txt

# 指定輸出文件
node txt-to-md-converter.js novel.txt novel.md
```

### 批量轉換

```bash
# 轉換目錄中的所有 TXT 文件
node txt-to-md-converter.js --batch ./novels

# 指定輸出目錄
node txt-to-md-converter.js --batch ./novels ./converted
```

### 查看幫助

```bash
node txt-to-md-converter.js --help
```

## 📝 支援的章節格式

轉換器能夠識別以下章節標題格式：

### 中文格式
- `第一章 標題`
- `第一節 標題`
- `第1章 標題`
- `第1節 標題`

### 英文格式
- `Chapter 1 標題`
- `Section 1 標題`

### 數字格式
- `1. 標題`
- `一. 標題`

## 📋 輸出格式

轉換後的 Markdown 文件包含：

1. **文件標題**：使用原文件名作為主標題
2. **目錄**：自動生成的章節目錄，帶錨點連結
3. **章節內容**：格式化的章節內容，保持段落結構

### 示例輸出

```markdown
# 小說標題

# 目錄

1. [第一章](#第一章)
2. [第二章](#第二章)
3. [第三章](#第三章)

---

## 第一章

章節內容...

## 第二章

章節內容...
```

## ⚙️ 進階功能

### 自定義章節識別

如果需要支援其他章節格式，可以修改 `chapterPatterns` 數組：

```javascript
this.chapterPatterns = [
  /^第[一二三四五六七八九十百千萬\d]+章\s*[^\n]*$/m,
  /^第[一二三四五六七八九十百千萬\d]+節\s*[^\n]*$/m,
  /^Chapter\s*\d+[^\n]*$/im,
  /^Section\s*\d+[^\n]*$/im,
  /^[\d]+\.\s*[^\n]+$/m,
  /^[一二三四五六七八九十]+\.\s*[^\n]+$/m,
  // 添加自定義格式
  /^你的格式.*$/m
];
```

### 批量處理

腳本支援批量處理多個文件，會自動：

- 掃描指定目錄中的所有 `.txt` 文件
- 為每個文件生成對應的 `.md` 文件
- 顯示轉換統計信息

## 🔧 技術特性

### 文本清理
- 統一換行符（Windows/Unix）
- 清理多餘空行
- 保持段落結構

### 章節處理
- 智能識別章節標題
- 保持章節內容完整性
- 自動生成錨點

### 目錄生成
- 自動編號
- 錨點連結
- 美化格式

## 📊 使用示例

### 轉換單個文件

```bash
node txt-to-md-converter.js test-novel.txt
```

輸出：
```
✅ 轉換完成！
📁 輸入文件: test-novel.txt
📁 輸出文件: test-novel.md
📖 章節數量: 10
```

### 批量轉換

```bash
node txt-to-md-converter.js --batch ./novels
```

輸出：
```
📁 找到 5 個 TXT 文件

🔄 正在轉換: novel1.txt
✅ 轉換完成！
📁 輸入文件: novels/novel1.txt
📁 輸出文件: novels/novel1.md
📖 章節數量: 15

🔄 正在轉換: novel2.txt
✅ 轉換完成！
📁 輸入文件: novels/novel2.txt
📁 輸出文件: novels/novel2.md
📖 章節數量: 12

📊 轉換統計:
✅ 成功: 5 個文件
❌ 失敗: 0 個文件
```

## 🎯 與電子書系統整合

轉換後的 Markdown 文件可以直接上傳到您的電子書系統：

1. **格式相容**：生成的 MD 文件與您的系統完全相容
2. **目錄支援**：自動生成的目錄可以在閱讀器中導航
3. **樣式一致**：使用標準 Markdown 語法，支援自定義樣式

### 上傳到系統

```bash
# 轉換文件
node txt-to-md-converter.js your-novel.txt

# 上傳到電子書系統
# 使用您的上傳界面或 API
```

## 🛠️ 故障排除

### 常見問題

**Q: 章節沒有被正確識別？**
A: 檢查章節標題格式是否符合支援的模式，或添加自定義模式。

**Q: 輸出文件編碼問題？**
A: 腳本使用 UTF-8 編碼，確保輸入文件也是 UTF-8 格式。

**Q: 批量轉換失敗？**
A: 檢查目錄權限和文件是否存在。

### 調試模式

可以修改腳本添加更多調試信息：

```javascript
// 在 convertTxtToMd 方法中添加
console.log('檢測到的章節:', chapters.map(c => c.title));
```

## 📄 授權

此腳本為開源項目，可自由使用和修改。

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request 來改進此轉換器。

---

**🎉 享受您的 Markdown 電子書創作之旅！**
