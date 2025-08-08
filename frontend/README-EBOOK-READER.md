# 電子書閱讀器功能說明

## 新增功能

### 1. 螢幕高度限制
- 閱讀區域會根據當前螢幕高度自動調整
- 支援響應式設計，在不同設備上都能正常顯示
- 自動計算可用閱讀空間，排除工具列、資訊列和進度列的高度

### 2. 分頁功能
- 根據螢幕高度和字體大小自動分頁
- 每頁內容會完整顯示，不會被截斷
- 支援動態重新分頁（當字體大小改變時）

### 3. 翻頁控制
- **按鈕控制**：上一頁/下一頁按鈕
- **鍵盤控制**：
  - 左箭頭鍵或上箭頭鍵：上一頁
  - 右箭頭鍵或下箭頭鍵：下一頁
  - 空白鍵：下一頁
- **頁面資訊**：顯示當前頁數和總頁數

### 4. 閱讀進度追蹤
- 即時顯示閱讀進度百分比
- 進度條視覺化顯示
- 根據當前頁面自動更新

### 5. 響應式設計
- **桌面版**：完整的工具列和翻頁控制
- **平板版**：調整佈局以適應中等螢幕
- **手機版**：垂直排列的控制項，優化觸控操作

## 技術實現

### 分頁算法
```javascript
const createPages = () => {
  const contentLines = content.split('\n')
  const pages = []
  let currentPageContent = []
  let currentHeight = 0
  const lineHeight = fontSize * 1.8

  contentLines.forEach((line, index) => {
    const lineHeightPx = line ? lineHeight : lineHeight * 0.5
    
    if (currentHeight + lineHeightPx > pageHeight) {
      pages.push(currentPageContent.join('\n'))
      currentPageContent = [line]
      currentHeight = lineHeightPx
    } else {
      currentPageContent.push(line)
      currentHeight += lineHeightPx
    }
  })
}
```

### 螢幕高度計算
```javascript
const calculatePageHeight = () => {
  const toolbarHeight = 80
  const infoBarHeight = 50
  const progressHeight = 60
  const padding = 40
  
  const availableHeight = window.innerHeight - toolbarHeight - infoBarHeight - progressHeight - padding
  setPageHeight(availableHeight)
}
```

## 使用方式

1. **載入電子書**：點擊書籍列表中的"閱讀電子書"按鈕
2. **調整字體**：使用工具列中的 A+ 和 A- 按鈕
3. **切換主題**：點擊月亮/太陽圖示切換明暗主題
4. **翻頁**：
   - 點擊"上一頁"/"下一頁"按鈕
   - 使用鍵盤方向鍵或空白鍵
5. **查看進度**：底部進度條顯示當前閱讀進度

## 特色功能

- **自動適應**：視窗大小改變時自動重新分頁
- **字體調整**：字體大小改變時重新計算分頁
- **無縫體驗**：翻頁時保持閱讀位置
- **視覺回饋**：按鈕懸停效果和禁用狀態
- **無障礙支援**：鍵盤導航和螢幕閱讀器友好

## 瀏覽器相容性

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 未來改進

- [ ] 書籤功能
- [ ] 搜尋文字功能
- [ ] 筆記和標記功能
- [ ] 夜間模式優化
- [ ] 離線閱讀支援 