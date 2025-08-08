# 書籍管理系統 - 前後分離架構

這是一個使用 React + Express.js 建立的前後分離書籍管理系統。

## 專案結構

```
0725DEMO/
├── ExpressByMySQL/     # 後端 API 服務器
│   ├── api/           # API 路由
│   ├── config/        # 資料庫配置
│   ├── models/        # Sequelize 模型
│   ├── app.js         # Express 應用程式
│   └── package.json   # 後端依賴
└── frontend/          # 前端 React 應用
    ├── src/           # React 源碼
    ├── public/        # 靜態檔案
    └── package.json   # 前端依賴
```

## 技術架構

### 後端 (ExpressByMySQL)
- **框架**: Express.js
- **資料庫**: MySQL + Sequelize ORM
- **功能**: 純 API 服務，提供 RESTful API
- **端口**: 3000

### 前端 (frontend)
- **框架**: React + Vite
- **功能**: 完整的用戶介面，包含書籍管理功能
- **端口**: 5174

## 功能特色

### 書籍管理
- ✅ 新增書籍
- ✅ 編輯書籍
- ✅ 刪除書籍
- ✅ 查看書籍列表
- ✅ 搜尋書籍
- ✅ 依分類篩選

### 用戶介面
- ✅ 響應式設計
- ✅ 現代化 UI
- ✅ 導航欄
- ✅ Modal 對話框
- ✅ 錯誤處理

## 安裝與運行

### 1. 安裝後端依賴
```bash
cd ExpressByMySQL
npm install
```

### 2. 設定資料庫
```bash
# 初始化資料庫
npm run init-db

# 執行資料庫遷移
npx sequelize-cli db:migrate

# 執行種子資料
npx sequelize-cli db:seed:all
```

### 3. 啟動後端服務器
```bash
npm run dev
```

### 4. 安裝前端依賴
```bash
cd ../frontend
npm install
```

### 5. 啟動前端開發服務器
```bash
npm run dev
```

## API 端點

### 書籍 API
- `GET /api/books` - 取得所有書籍
- `GET /api/books/:id` - 取得單一書籍
- `POST /api/books` - 新增書籍
- `PUT /api/books/:id` - 更新書籍
- `DELETE /api/books/:id` - 刪除書籍
- `GET /api/books/search/:keyword` - 搜尋書籍
- `GET /api/books/category/:category` - 依分類取得書籍

## 前後分離優勢

1. **獨立開發**: 前後端可以獨立開發和部署
2. **技術靈活**: 前端可以使用任何框架，後端專注於 API
3. **擴展性**: 可以輕鬆添加多個前端應用
4. **維護性**: 程式碼分離，更容易維護
5. **效能**: 前端可以快取和優化

## 開發說明

### 後端開發
- 所有 API 回應都使用 JSON 格式
- 錯誤處理統一格式
- CORS 已設定允許前端存取

### 前端開發
- 使用 React Hooks 管理狀態
- Axios 處理 API 請求
- 響應式設計支援各種裝置

## 部署

### 後端部署
```bash
cd ExpressByMySQL
npm start
```

### 前端部署
```bash
cd frontend
npm run build
```

## 注意事項

1. 確保 MySQL 服務器正在運行
2. 檢查 `config/config.json` 中的資料庫連接設定
3. 前端預設連接到 `http://localhost:3000/api`
4. 如需修改 API 基礎 URL，請更新 `frontend/src/App.jsx` 中的 `API_BASE_URL` 