# 書籍管理系統 - 認證與權限管理

這是一個完整的書籍管理系統，包含用戶認證、權限管理和個人書庫功能。

## 🚀 快速開始

### 1. 安裝依賴

```bash
# 後端依賴
cd ExpressByMySQL
npm install

# 前端依賴
cd ../frontend
npm install
```

### 2. 設置資料庫

確保您的 MySQL 資料庫正在運行，並更新 `ExpressByMySQL/config/config.json` 中的資料庫連接資訊。

### 3. 初始化系統

```bash
cd ExpressByMySQL
npm run setup
```

這將：
- 創建所有必要的資料庫表格
- 創建管理員帳戶（admin/admin）

### 4. 啟動服務

```bash
# 啟動後端 API 服務器
cd ExpressByMySQL
npm run dev

# 啟動前端開發服務器
cd ../frontend
npm run dev
```

## 👥 用戶角色與權限

### 管理員 (admin)
- 完整的管理權限
- 可以管理所有用戶
- 可以管理所有書籍
- 可以查看系統統計

### 一般用戶 (user)
- 可以註冊和登入
- 可以管理自己的個人書庫
- 可以將書籍添加到個人書庫
- 可以追蹤閱讀進度、評分和珍藏

## 🔐 認證功能

### 用戶註冊
- 用戶名（至少3個字符）
- 電子郵件（必須是有效格式）
- 密碼（至少6個字符）
- 密碼確認

### 用戶登入
- 支援用戶名或電子郵件登入
- JWT Token 認證
- 自動登入檢查

### 密碼安全
- bcrypt 加密
- 密碼強度驗證
- 密碼更改功能

## 📚 個人書庫功能

### 書籍管理
- 添加書籍到個人書庫
- 從書庫移除書籍
- 批量操作支援

### 閱讀追蹤
- 閱讀進度追蹤（0-100%）
- 書籍評分（1-5星）
- 珍藏功能
- 閱讀統計

### 篩選和搜尋
- 按珍藏狀態篩選
- 按閱讀進度篩選
- 書籍標題和作者搜尋
- 分頁顯示

## 👨‍💼 管理員功能

### 用戶管理
- 查看所有用戶列表
- 啟用/停用用戶帳戶
- 更改用戶角色
- 刪除用戶
- 搜尋用戶

### 系統統計
- 用戶書庫統計
- 閱讀進度統計
- 評分統計

## 🛠️ API 端點

### 認證 API
- `POST /api/auth/register` - 用戶註冊
- `POST /api/auth/login` - 用戶登入
- `GET /api/auth/me` - 獲取當前用戶資訊
- `PUT /api/auth/profile` - 更新用戶資料
- `PUT /api/auth/change-password` - 更改密碼

### 用戶管理 API (管理員)
- `GET /api/auth/users` - 獲取所有用戶
- `PUT /api/auth/users/:id/status` - 更新用戶狀態
- `PUT /api/auth/users/:id/role` - 更新用戶角色
- `DELETE /api/auth/users/:id` - 刪除用戶

### 用戶書庫 API
- `GET /api/user-books/my-library` - 獲取個人書庫
- `POST /api/user-books/add-to-library` - 添加書籍到書庫
- `DELETE /api/user-books/remove-from-library/:book_id` - 從書庫移除書籍
- `PUT /api/user-books/update-book/:book_id` - 更新書籍狀態
- `GET /api/user-books/favorites` - 獲取珍藏書籍
- `GET /api/user-books/reading-stats` - 獲取閱讀統計

## 🔧 技術架構

### 後端技術
- Node.js + Express
- MySQL + Sequelize ORM
- JWT 認證
- bcrypt 密碼加密
- 審計日誌系統

### 前端技術
- React 18
- React Router v6
- SCSS 樣式
- 響應式設計
- 深色主題支援

### 安全特性
- JWT Token 認證
- 密碼加密存儲
- 權限驗證中間件
- 審計日誌記錄
- CORS 配置

## 📱 響應式設計

系統支援各種設備：
- 桌面電腦
- 平板電腦
- 手機

## 🌙 深色主題

系統自動支援深色主題，會根據用戶的系統設置自動切換。

## 🔄 開發模式

### 後端開發
```bash
cd ExpressByMySQL
npm run dev
```

### 前端開發
```bash
cd frontend
npm run dev
```

## 📝 注意事項

1. **首次登入**：請使用管理員帳戶（admin/admin）首次登入，並立即更改密碼。

2. **資料庫備份**：建議定期備份資料庫。

3. **生產環境**：部署到生產環境時，請：
   - 更改 JWT 密鑰
   - 設置強密碼
   - 配置 HTTPS
   - 設置適當的 CORS 策略

4. **安全性**：
   - 定期更新依賴包
   - 監控審計日誌
   - 實施速率限制

## 🐛 故障排除

### 常見問題

1. **資料庫連接失敗**
   - 檢查 MySQL 服務是否運行
   - 驗證資料庫連接配置
   - 確保資料庫用戶有適當權限

2. **前端無法連接後端**
   - 檢查後端服務是否運行在正確端口
   - 驗證 CORS 配置
   - 檢查網路連接

3. **認證失敗**
   - 檢查 JWT 密鑰配置
   - 驗證 Token 是否過期
   - 檢查用戶帳戶是否啟用

## 📞 支援

如有問題，請檢查：
1. 控制台錯誤訊息
2. 網路請求狀態
3. 資料庫連接狀態
4. 權限配置

---

**版本**: 1.0.0  
**最後更新**: 2024年  
**授權**: MIT License
