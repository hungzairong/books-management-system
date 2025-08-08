# 書籍管理系統

這是一個完整的書籍管理系統，使用 Express.js、MySQL 和 Handlebars 建立。

## 功能特色

- ✅ 完整的 CRUD 操作（新增、讀取、更新、刪除）
- ✅ 搜尋功能（標題、作者、描述）
- ✅ 分類篩選
- ✅ 響應式設計
- ✅ 即時資料驗證
- ✅ 美觀的使用者介面

## 安裝和設定

### 1. 安裝依賴套件

```bash
npm install
```

### 2. 設定資料庫

請確認您的 MySQL 資料庫設定正確。編輯 `util/database.js` 檔案：

```javascript
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '您的密碼',
    database: 'books',
    port: 3306,
});
```

### 3. 初始化資料庫

```bash
npm run init-db
```

這會自動建立 `books` 表格並插入範例資料。

### 4. 啟動應用程式

```bash
npm run dev
```

應用程式將在 `http://localhost:3000` 運行。

## API 端點

### 書籍管理 API

| 方法 | 端點 | 描述 |
|------|------|------|
| GET | `/api/books` | 取得所有書籍 |
| GET | `/api/books/:id` | 取得單一書籍 |
| POST | `/api/books` | 新增書籍 |
| PUT | `/api/books/:id` | 更新書籍 |
| DELETE | `/api/books/:id` | 刪除書籍 |
| GET | `/api/books/search/:keyword` | 搜尋書籍 |
| GET | `/api/books/category/:category` | 依分類取得書籍 |

### 請求範例

#### 新增書籍
```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "JavaScript 高級程式設計",
    "author": "Nicholas C. Zakas",
    "isbn": "9787115545384",
    "price": 89.00,
    "description": "深入學習 JavaScript 的經典教材",
    "category": "程式設計"
  }'
```

#### 取得所有書籍
```bash
curl http://localhost:3000/api/books
```

#### 搜尋書籍
```bash
curl http://localhost:3000/api/books/search/JavaScript
```

## 資料庫結構

### books 表格

| 欄位 | 類型 | 說明 |
|------|------|------|
| id | INT | 主鍵，自動遞增 |
| title | VARCHAR(255) | 書籍標題（必填） |
| author | VARCHAR(255) | 作者（必填） |
| isbn | VARCHAR(20) | ISBN 號碼 |
| price | DECIMAL(10,2) | 價格 |
| description | TEXT | 書籍描述 |
| category | VARCHAR(100) | 分類 |
| created_at | TIMESTAMP | 建立時間 |
| updated_at | TIMESTAMP | 更新時間 |

## 前端功能

### 主要功能
- 📚 書籍列表顯示
- 🔍 即時搜尋功能
- 🏷️ 分類篩選
- ➕ 新增書籍（Modal 表單）
- ✏️ 編輯書籍（Modal 表單）
- 🗑️ 刪除書籍（確認對話框）
- 🔄 重新整理資料

### 使用者介面特色
- 📱 響應式設計，支援各種裝置
- 🎨 現代化的 Bootstrap 5 介面
- ⚡ 即時回饋和錯誤處理
- 🔔 成功/錯誤訊息提示
- ⏳ 載入動畫效果

## 檔案結構

```
ExpressByMySQL/
├── api/
│   ├── index.js          # API 路由入口
│   └── books.js          # 書籍 API 路由
├── util/
│   └── database.js       # MySQL 資料庫連接
├── views/
│   ├── books.hbs         # 書籍管理頁面
│   └── partials/
│       └── navbar.hbs    # 導航欄
├── public/
│   └── js/
│       └── books.js      # 前端 JavaScript
├── init-database.js      # 資料庫初始化腳本
└── app.js               # 應用程式入口
```

## 使用說明

### 1. 訪問書籍管理頁面
在瀏覽器中訪問 `http://localhost:3000/books`

### 2. 新增書籍
1. 點擊「新增書籍」按鈕
2. 填寫書籍資訊（標題和作者為必填）
3. 點擊「儲存」按鈕

### 3. 編輯書籍
1. 在書籍列表中點擊「編輯」按鈕
2. 修改書籍資訊
3. 點擊「更新」按鈕

### 4. 刪除書籍
1. 在書籍列表中點擊「刪除」按鈕
2. 確認刪除操作
3. 點擊「確認刪除」按鈕

### 5. 搜尋書籍
1. 在搜尋框中輸入關鍵字
2. 按 Enter 鍵或點擊搜尋按鈕

### 6. 篩選書籍
1. 選擇分類下拉選單
2. 系統會自動篩選該分類的書籍

## 技術架構

- **後端**: Express.js + MySQL
- **前端**: Handlebars + Bootstrap 5 + JavaScript
- **資料庫**: MySQL
- **API**: RESTful API 設計

## 開發者資訊

這個系統展示了：
- Express.js 路由管理
- MySQL 資料庫操作
- RESTful API 設計
- 前端 JavaScript 模組化
- 響應式 Web 設計
- 完整的 CRUD 操作實作

## 授權

此專案僅供學習和開發使用。 