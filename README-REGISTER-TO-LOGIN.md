# 註冊成功後跳轉到登入頁面功能

## 功能描述

根據用戶需求，註冊成功後應該跳轉到登入頁面，而不是直接登入並跳轉到首頁。

## 修改內容

### 1. AuthPage.jsx 修改

**檔案位置**: `frontend/src/components/Auth/AuthPage.jsx`

**修改內容**:
- 修改 `handleRegisterSuccess` 函數
- 註冊成功後切換到登入頁面 (`setIsLogin(true)`)
- 清除註冊成功後的認證信息，讓用戶需要重新登入

```javascript
// 處理註冊成功
const handleRegisterSuccess = async (userData) => {
  const result = await handleRegister(userData);
  if (result.success) {
    // 註冊成功後跳轉到登入頁面
    setIsLogin(true);
    // 清除註冊成功後的認證信息，讓用戶需要重新登入
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  return result;
};
```

### 2. useAuth.js 修改

**檔案位置**: `frontend/src/hooks/useAuth.js`

**修改內容**:
- 修改 `handleRegister` 函數
- 註冊成功後不自動設置認證狀態
- 清除認證狀態，確保用戶需要重新登入

```javascript
// 註冊功能
const handleRegister = async (userData) => {
  setLoading(true)
  
  try {
    const result = await authService.register(userData)
    
    // 註冊成功後不自動設置認證狀態，讓用戶需要重新登入
    if (result.success) {
      // 清除認證狀態，確保用戶需要重新登入
      setUser(null)
      setUserPermissions({
        isAuthenticated: false,
        canManageBooks: false,
        canDeleteBooks: false,
        canViewReports: false,
        canManageUsers: false,
        isAdmin: false
      })
      setCurrentRole('guest')
    }
    
    return result
  } catch (error) {
    console.error('註冊錯誤:', error)
    return {
      success: false,
      message: '註冊失敗'
    }
  } finally {
    setLoading(false)
  }
}
```

### 3. authService.js 修改

**檔案位置**: `frontend/src/services/authService.js`

**修改內容**:
- 修改 `register` 方法
- 註冊成功後不自動設置認證信息
- 註解掉自動設置認證的代碼

```javascript
// 用戶註冊
async register(userData) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });

    const data = await response.json();

    // 註冊成功後不自動設置認證信息，讓用戶需要重新登入
    // if (data.success) {
    //   this.setAuth(data.data.token, data.data.user);
    // }

    return data;
  } catch (error) {
    console.error('註冊錯誤:', error);
    return {
      success: false,
      message: '註冊失敗，請稍後再試'
    };
  }
}
```

## 功能流程

1. **用戶註冊**: 用戶填寫註冊表單並提交
2. **後端處理**: 後端創建新用戶帳戶
3. **前端處理**: 
   - 註冊成功後不自動設置認證信息
   - 清除任何可能的認證狀態
   - 切換到登入頁面
4. **用戶登入**: 用戶需要手動輸入帳號密碼登入
5. **登入成功**: 登入成功後跳轉到首頁或之前的頁面

## 優點

1. **安全性**: 用戶需要手動登入，避免自動登入的安全風險
2. **用戶體驗**: 明確的註冊成功提示，然後引導用戶登入
3. **一致性**: 符合大多數網站的註冊流程慣例
4. **可控制**: 用戶可以選擇何時登入，而不是被強制登入

## 測試步驟

1. 訪問註冊頁面
2. 填寫註冊表單並提交
3. 確認註冊成功後自動跳轉到登入頁面
4. 使用註冊的帳號密碼登入
5. 確認登入成功後跳轉到首頁

## 注意事項

- 註冊成功後會清除任何可能的認證信息
- 用戶必須手動登入才能使用系統功能
- 這個修改不會影響現有的登入功能
