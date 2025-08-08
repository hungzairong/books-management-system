# 章節選擇功能說明

## 功能概述

閱讀頁面現在具備了完整的章節選擇功能，讓使用者可以快速跳轉到指定的章節進行閱讀。

## 主要功能

### 1. 自動章節解析
- 自動識別 Markdown 格式的標題（# ## ### #### ##### ######）
- 支援多層級章節結構
- 自動計算章節對應的頁面位置

### 2. 章節選擇器
- 點擊工具列中的 📖 按鈕開啟章節選擇器
- 顯示所有章節的層級結構
- 顯示每個章節對應的頁面號碼
- 當前章節會以高亮顯示

### 3. 章節導航
- 在頁面底部顯示當前章節資訊
- 提供上一章/下一章快速導航按鈕
- 支援鍵盤快捷鍵（C 鍵開啟章節選擇器）

### 4. 章節資訊顯示
- 在書籍資訊列顯示當前章節名稱
- 在頁面控制區域顯示章節導航

## 使用方法

### 開啟章節選擇器
1. 在閱讀頁面點擊工具列中的 📖 按鈕
2. 或使用鍵盤快捷鍵 `C` 鍵

### 跳轉到指定章節
1. 在章節選擇器中點擊想要閱讀的章節
2. 系統會自動跳轉到該章節的起始頁面

### 章節導航
1. 使用頁面底部的 ◀ ▶ 按鈕進行章節導航
2. 或直接在章節選擇器中選擇章節

## 技術實現

### 章節解析
```javascript
const parseChapters = () => {
  const chapterRegex = /^(#{1,6})\s+(.+)$/gm
  const chapterList = []
  let match

  while ((match = chapterRegex.exec(content)) !== null) {
    const level = match[1].length
    const title = match[2].trim()
    const position = match.index
    
    chapterList.push({
      level,
      title,
      position,
      pageIndex: findPageByPosition(position)
    })
  }

  setChapters(chapterList)
}
```

### 頁面位置計算
```javascript
const findPageByPosition = (position) => {
  if (!pages.length) return 0
  
  let currentPos = 0
  for (let i = 0; i < pages.length; i++) {
    currentPos += pages[i].length + 1
    if (currentPos >= position) {
      return i
    }
  }
  return pages.length - 1
}
```

### 章節跳轉
```javascript
const jumpToChapter = (chapterIndex) => {
  if (chapterIndex >= 0 && chapterIndex < chapters.length) {
    const chapter = chapters[chapterIndex]
    setCurrentPage(chapter.pageIndex)
    setCurrentChapter(chapterIndex)
    setShowChapterSelector(false)
  }
}
```

## 樣式特色

### 章節選擇器
- 半透明背景，毛玻璃效果
- 漸層背景的標題列
- 章節層級以縮排顯示
- 當前章節高亮顯示
- 響應式設計，支援手機瀏覽

### 章節導航按鈕
- 圓形按鈕設計
- 漸層背景色彩
- 懸停動畫效果
- 禁用狀態視覺反饋

## 測試頁面

可以訪問 `/chapter-test` 頁面來測試章節選擇功能：

- 包含 5 個章節的測試內容
- 支援不同層級的標題結構
- 完整的章節選擇和導航功能

## 支援的 Markdown 格式

- `# 一級標題`
- `## 二級標題`
- `### 三級標題`
- `#### 四級標題`
- `##### 五級標題`
- `###### 六級標題`

## 瀏覽器相容性

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 未來改進

1. 支援更多章節格式（如數字章節）
2. 章節書籤功能
3. 章節閱讀進度記錄
4. 章節搜尋功能
5. 章節匯出功能
