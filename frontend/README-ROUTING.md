# React Router 統一路由管理系統

## 概述

此專案已重構為使用統一的路由管理系統，提供集中化的路由配置、權限控制和導航管理。

## 路由結構

### 主要路由
- `/` - 首頁 (Home 元件)
- `/books` - 書籍管理頁面 (Books 元件)
- `/about` - 關於頁面 (About 元件)

## 統一路由管理架構

### 檔案結構
```
src/
├── App.jsx              # 主應用程式元件
├── App.css              # 全域樣式
├── components/          # 元件目錄
│   ├── Navbar.jsx      # 導航欄元件
│   ├── Home.jsx        # 首頁元件
│   ├── Books.jsx       # 書籍管理元件
│   └── About.jsx       # 關於頁面元件
├── router/             # 路由管理目錄
│   ├── index.jsx       # 主要路由配置
│   ├── routerUtils.js  # 路由工具函數
│   ├── RouteGuard.jsx  # 路由守衛元件
│   ├── types.js        # 類型定義
│   └── README.md       # 路由管理說明
├── examples/           # 示例檔案
│   └── RouteExample.jsx # 路由使用示例
└── main.jsx            # 應用程式入口
```

## 技術特色

### 統一路由配置 (`router/index.jsx`)
- 集中管理所有路由配置
- 支援路由元資料（權限、圖示等）
- 易於擴展和維護

```javascript
const routes = [
  {
    path: '/',
    element: <Home />,
    title: '首頁',
    description: '書籍管理系統首頁',
    meta: {
      requiresAuth: false,
      permissions: [],
      icon: '🏠'
    }
  }
]
```

### 路由工具函數 (`router/routerUtils.js`)
提供豐富的路由操作功能：
- `getRouteByPath(path)` - 根據路徑獲取路由資訊
- `getNavigationMenu(userPermissions)` - 獲取導航選單
- `routeGuard(path, userPermissions)` - 路由權限檢查
- `canAccessRoute(path, userPermissions)` - 檢查訪問權限

### 路由守衛 (`router/RouteGuard.jsx`)
- 提供權限控制功能
- 支援重定向機制
- 可擴展的權限檢查邏輯

### 權限系統
支援多層級的權限控制：
- **認證檢查**: `requiresAuth: true/false`
- **權限檢查**: `permissions: ['canManageBooks']`
- **用戶權限**: 傳遞用戶權限物件

## 使用方式

### 基本使用
```javascript
// App.jsx
import AppRoutes from './router'

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  )
}
```

### 權限控制
```javascript
// 傳遞用戶權限
const userPermissions = {
  isAuthenticated: true,
  canManageBooks: true,
  isAdmin: false
}

<Navbar userPermissions={userPermissions} />
```

### 路由守衛
```javascript
import RouteGuard from './router/RouteGuard'

function App() {
  const userPermissions = {
    isAuthenticated: true,
    canManageBooks: true
  }

  return (
    <Router>
      <RouteGuard userPermissions={userPermissions}>
        <AppRoutes />
      </RouteGuard>
    </Router>
  )
}
```

## 路由功能

### URL 管理
- 每個頁面都有對應的 URL
- 支援瀏覽器的前進/後退功能
- 可以直接書籤特定頁面
- SEO 友善的 URL 結構

### 導航功能
- **主動態導航**: 當前頁面的導航連結會高亮顯示
- **圖示支援**: 每個路由都有對應的圖示
- **權限控制**: 根據用戶權限顯示/隱藏導航項目
- **無重新載入**: 頁面切換不會重新載入整個應用程式

### 權限控制
- **認證檢查**: 檢查用戶是否已登入
- **權限檢查**: 檢查用戶是否有特定權限
- **動態導航**: 根據權限動態生成導航選單
- **路由守衛**: 防止未授權訪問

## 擴展指南

### 新增路由
1. 在 `router/index.jsx` 的 `routes` 陣列中新增路由配置
2. 創建對應的頁面元件
3. 設定適當的權限要求

```javascript
{
  path: '/new-page',
  element: <NewPage />,
  title: '新頁面',
  description: '新頁面描述',
  meta: {
    requiresAuth: true,
    permissions: ['canAccessNewPage'],
    icon: '🆕'
  }
}
```

### 新增權限
1. 在 `router/types.js` 中定義新的權限類型
2. 在 `router/routerUtils.js` 中實作權限檢查邏輯
3. 在路由配置中使用新權限

### 自定義路由守衛
可以擴展 `RouteGuard.jsx` 以支援更複雜的權限邏輯：

```javascript
// 自定義權限檢查
const customRouteGuard = (path, userPermissions) => {
  // 實作自定義邏輯
  return { allowed: true, redirect: null }
}
```

## 示例檔案

查看 `examples/RouteExample.jsx` 了解完整的使用示例，包含：
- 權限控制面板
- 動態導航選單
- 路由守衛實作

## 開發注意事項

- 所有路由配置都在 `router/index.jsx` 中管理
- 使用 `router/routerUtils.js` 中的函數進行路由操作
- 權限檢查通過 `RouteGuard` 元件實作
- 導航選單根據用戶權限動態生成
- 所有路由工具函數都是純函數，便於測試

## 最佳實踐

1. **集中管理**: 所有路由配置都在 `router/index.jsx` 中管理
2. **權限分離**: 使用 `meta` 物件分離路由和權限邏輯
3. **工具函數**: 使用 `routerUtils.js` 中的函數進行路由操作
4. **類型安全**: 參考 `types.js` 中的類型定義
5. **可擴展性**: 設計支援未來功能擴展的結構 