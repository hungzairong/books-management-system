# ExpressByMySQL - 現代化 Web 應用程式

這是一個使用 Express.js、Handlebars 和 MySQL 建立的現代化 Web 應用程式，具有美觀的 UI/UX 設計和完整的書籍管理功能。

## 🎨 設計特色

### 現代化視覺設計
- **漸變背景**: 使用美麗的紫色漸變背景
- **玻璃擬態效果**: 半透明卡片和導航欄設計
- **動畫效果**: 豐富的 CSS 動畫和過渡效果
- **響應式設計**: 完美支援桌面、平板和手機裝置

### 互動體驗
- **懸停效果**: 卡片、按鈕和連結的動態懸停效果
- **漣漪效果**: 按鈕點擊時的漣漪動畫
- **滾動動畫**: 元素進入視窗時的淡入動畫
- **導航欄滾動**: 智能的導航欄隱藏/顯示效果

### 視覺元素
- **Font Awesome 圖標**: 豐富的圖標系統
- **漸變文字**: 標題使用漸變色彩效果
- **徽章系統**: 美觀的狀態徽章
- **載入動畫**: 優雅的載入指示器

## 🚀 技術架構

### 後端技術
- **Node.js**: JavaScript 運行環境
- **Express.js**: Web 應用程式框架
- **MySQL**: 關聯式資料庫
- **Handlebars**: 模板引擎

### 前端技術
- **Bootstrap 5**: CSS 框架
- **Font Awesome 6**: 圖標庫
- **現代化 CSS**: CSS 變數、Flexbox、Grid
- **JavaScript ES6+**: 現代化 JavaScript

### 安全功能
- **輸入驗證**: 表單驗證和資料清理
- **SQL 注入防護**: 參數化查詢
- **XSS 防護**: 輸出編碼
- **錯誤處理**: 完整的錯誤處理機制

## 📁 專案結構

```
ExpressByMySQL/
├── api/                    # API 路由
│   ├── index.js           # 主要 API
│   └── books.js           # 書籍 API
├── public/                # 靜態資源
│   ├── css/
│   │   └── style.css      # 現代化樣式
│   ├── js/
│   │   └── main.js        # 互動功能
│   └── images/            # 圖片資源
├── routes/                # 路由處理
│   └── index.js           # 主要路由
├── views/                 # 視圖模板
│   ├── layouts/
│   │   └── main.hbs       # 主要佈局
│   ├── partials/
│   │   ├── navbar.hbs     # 導航欄
│   │   └── footer.hbs     # 頁腳
│   ├── home.hbs           # 首頁
│   ├── about.hbs          # 關於頁面
│   └── books.hbs          # 書籍管理頁面
├── app.js                 # 應用程式入口
└── package.json           # 專案配置
```

## 🎯 功能特色

### 書籍管理
- ✅ 書籍 CRUD 操作
- ✅ 書籍搜尋和篩選
- ✅ 書籍分類管理
- ✅ 資料驗證功能

### 產品管理
- ✅ 產品 CRUD 操作
- ✅ 產品搜尋和篩選
- ✅ 產品分類管理
- ✅ 圖片上傳功能

### 系統功能
- ✅ RESTful API 設計
- ✅ 響應式 Web 設計
- ✅ 現代化 UI/UX
- ✅ 完整的錯誤處理

## 🎨 設計系統

### 色彩方案
```css
--primary-color: #667eea    /* 主要色彩 */
--secondary-color: #764ba2  /* 次要色彩 */
--accent-color: #f093fb     /* 強調色彩 */
--success-color: #4facfe    /* 成功色彩 */
--warning-color: #43e97b    /* 警告色彩 */
--danger-color: #fa709a     /* 危險色彩 */
```

### 動畫效果
- **fade-in**: 淡入動畫
- **slide-in-left**: 左側滑入
- **slide-in-right**: 右側滑入
- **bounce-in**: 彈跳進入
- **zoom-in**: 縮放進入

### 互動效果
- **懸停變換**: 元素懸停時的視覺回饋
- **漣漪效果**: 按鈕點擊的漣漪動畫
- **滾動動畫**: 元素進入視窗時的動畫
- **導航效果**: 智能導航欄行為

## 🚀 快速開始

### 安裝依賴
```bash
npm install
```

### 設定資料庫
1. 建立 MySQL 資料庫
2. 更新 `app.js` 中的資料庫連線設定
3. 執行資料庫遷移腳本

### 啟動應用程式
```bash
npm start
```

### 開發模式
```bash
npm run dev
```

## 📱 響應式設計

### 桌面版 (> 1200px)
- 完整功能展示
- 多欄位佈局
- 豐富的動畫效果

### 平板版 (768px - 1200px)
- 適中的佈局調整
- 保持主要功能
- 優化的觸控體驗

### 手機版 (< 768px)
- 單欄位佈局
- 簡化的導航
- 觸控友善的介面

## 🎯 瀏覽器支援

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🔧 自訂設定

### 修改色彩主題
編輯 `public/css/style.css` 中的 CSS 變數：

```css
:root {
    --primary-color: #your-color;
    --secondary-color: #your-color;
    /* 其他色彩變數 */
}
```

### 調整動畫效果
修改動畫持續時間和緩動函數：

```css
--transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
```

### 自訂圖標
使用 Font Awesome 圖標：

```html
<i class="fas fa-user"></i>
<i class="fab fa-github"></i>
```

## 📈 效能優化

### CSS 優化
- 使用 CSS 變數減少重複
- 優化的動畫效能
- 最小化重繪和重排

### JavaScript 優化
- 事件委託
- 防抖和節流
- 非同步載入

### 圖片優化
- 響應式圖片
- 延遲載入
- 圖片壓縮

## 🤝 貢獻指南

1. Fork 專案
2. 建立功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交變更 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 📄 授權

本專案採用 MIT 授權 - 查看 [LICENSE](LICENSE) 檔案了解詳情。

## 📞 聯絡資訊

- **Email**: info@example.com
- **電話**: (02) 1234-5678
- **地址**: 台北市信義區信義路五段7號

---

**由 ❤️ 精心製作的現代化 Web 應用程式** 