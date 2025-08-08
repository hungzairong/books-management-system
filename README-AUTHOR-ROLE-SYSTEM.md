# 作者角色系統

## 系統概述

作者角色系統為一般用戶提供了晉升為作者的途徑，作者擁有比一般用戶更高的權限，可以上傳和管理自己的電子書。

## 角色權限對比

### 一般用戶 (user)
- ✅ 瀏覽和閱讀電子書
- ✅ 管理個人書庫（收藏、閱讀進度）
- ✅ 評分和評論書籍
- ❌ 無法上傳電子書
- ❌ 無法管理書籍

### 作者 (author)
- ✅ 瀏覽和閱讀電子書
- ✅ 管理個人書庫（收藏、閱讀進度）
- ✅ 評分和評論書籍
- ✅ **上傳自己的電子書**
- ✅ **管理自己上傳的書籍**
- ✅ **編輯自己書籍的資訊**
- ✅ **查看自己書籍的閱讀統計**
- ❌ 無法刪除書籍（需聯繫管理員）
- ❌ 無法管理其他用戶的書籍

### 管理員 (admin)
- ✅ 所有作者權限
- ✅ 刪除任何書籍
- ✅ 管理所有用戶
- ✅ 查看系統報告
- ✅ 審核作者申請

## 成為作者的流程

### 1. 申請階段
1. 用戶登入後，在個人資料頁面點擊「申請成為作者」
2. 填寫申請表單：
   - **申請原因**（必填，至少20字符）
   - **作品集**（可選）
   - **創作經驗**（可選）
3. 提交申請

### 2. 審核階段
1. 管理員在管理後台查看申請列表
2. 審核申請內容
3. 決定批准或拒絕
4. 系統自動更新用戶角色

### 3. 權限生效
- 申請批准後，用戶立即獲得作者權限
- 可以開始上傳和管理自己的電子書

## 技術實作

### 資料庫變更

#### 1. 用戶表 (users)
```sql
-- 修改 role 欄位，添加 'author' 選項
ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'author', 'user') DEFAULT 'user';
```

#### 2. 書籍表 (books)
```sql
-- 添加作者關聯
ALTER TABLE books ADD COLUMN author_id INT;
ALTER TABLE books ADD FOREIGN KEY (author_id) REFERENCES users(id);

-- 重命名現有欄位
ALTER TABLE books CHANGE COLUMN author author_name VARCHAR(255);
```

### API 端點

#### 申請成為作者
```
POST /api/auth/apply-author
Content-Type: application/json
Authorization: Bearer <token>

{
  "reason": "申請原因",
  "portfolio": "作品集連結",
  "experience": "創作經驗"
}
```

#### 管理員審核申請
```
PUT /api/auth/author-applications/:userId
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "status": "approved|rejected",
  "reason": "審核意見"
}
```

### 前端組件

#### 1. AuthorApplication.jsx
- 作者申請表單
- 權限說明
- 表單驗證

#### 2. AuthorApplications.jsx
- 管理員審核介面
- 申請列表顯示
- 審核操作

### 權限檢查

#### 前端權限檢查
```javascript
const { userPermissions } = useAuth();

// 檢查是否可以上傳書籍
if (userPermissions.canUploadBooks) {
  // 顯示上傳按鈕
}

// 檢查是否為作者
if (userPermissions.isAuthor) {
  // 顯示作者專用功能
}
```

#### 後端權限檢查
```javascript
// 檢查作者權限
const requireAuthor = requireRole(['admin', 'author']);

// 檢查管理員權限
const requireAdmin = requireRole(['admin']);
```

## 安全考量

### 1. 權限隔離
- 作者只能管理自己上傳的書籍
- 無法訪問其他用戶的私人資料
- 無法執行管理員專用操作

### 2. 審核機制
- 所有申請都需要管理員審核
- 記錄所有審核操作到審計日誌
- 防止自動批准機制

### 3. 資料驗證
- 前端和後端雙重驗證
- 防止權限提升攻擊
- 輸入資料清理和驗證

## 用戶體驗

### 1. 申請流程
- 清晰的權限說明
- 簡單的申請表單
- 即時的表單驗證
- 申請狀態追蹤

### 2. 權限升級
- 申請批准後立即生效
- 無需重新登入
- 自動顯示新功能

### 3. 管理介面
- 直觀的申請列表
- 詳細的申請資訊
- 便捷的審核操作

## 未來擴展

### 1. 申請狀態追蹤
- 用戶可以查看申請進度
- 管理員可以發送通知
- 申請歷史記錄

### 2. 作者等級系統
- 根據作品數量和品質分級
- 不同等級的權限差異
- 自動晉升機制

### 3. 作品審核
- 作者上傳的作品需要審核
- 內容品質控制
- 版權保護機制

## 測試案例

### 1. 申請流程測試
- [ ] 一般用戶可以提交申請
- [ ] 申請表單驗證正常
- [ ] 重複申請被阻止
- [ ] 已批准用戶無法重複申請

### 2. 權限測試
- [ ] 作者可以上傳書籍
- [ ] 作者只能管理自己的書籍
- [ ] 一般用戶無法上傳書籍
- [ ] 管理員可以管理所有書籍

### 3. 審核流程測試
- [ ] 管理員可以查看申請列表
- [ ] 審核操作正常執行
- [ ] 權限變更立即生效
- [ ] 審計日誌正確記錄

## 部署注意事項

### 1. 資料庫遷移
```bash
# 執行遷移腳本
node migrations/add-author-role.js
```

### 2. 權限更新
- 重新啟動後端服務
- 清除前端快取
- 測試權限系統

### 3. 監控和日誌
- 監控申請數量
- 追蹤審核效率
- 記錄異常操作
