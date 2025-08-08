const API_BASE_URL = 'http://localhost:3000/api';

class AuthService {
  constructor() {
    this.token = localStorage.getItem('token');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    console.log('AuthService 初始化:', { 
      hasToken: !!this.token, 
      hasUser: !!this.user,
      user: this.user 
    });
  }

  // 設置認證信息
  setAuth(token, user) {
    console.log('設置認證信息 - token:', token ? '已設置' : '未設置')
    console.log('設置認證信息 - user:', user)
    
    this.token = token;
    this.user = user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    console.log('認證信息已保存到 localStorage')
    console.log('設置完成後的內部狀態:', { hasToken: !!this.token, hasUser: !!this.user, user: this.user })

    // 通知全域：認證狀態已變更（登入）
    try {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('auth-changed', { detail: { authenticated: true, user: this.user } }))
      }
    } catch (e) {
      console.warn('auth-changed 事件派發失敗:', e)
    }
  }

  // 清除認證信息
  clearAuth() {
    console.log('清除認證信息')
    this.token = null;
    this.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('認證信息已清除')

    // 通知全域：認證狀態已變更（登出）
    try {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('auth-changed', { detail: { authenticated: false, user: null } }))
      }
    } catch (e) {
      console.warn('auth-changed 事件派發失敗:', e)
    }
  }

  // 獲取認證頭
  getAuthHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`
    };
    console.log('認證頭:', headers)
    return headers;
  }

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

  // 用戶登入
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (data.success) {
        console.log('設置認證信息:', data.data)
        this.setAuth(data.data.token, data.data.user);
        console.log('認證信息設置完成')
        
        // 立即驗證設置是否成功
        console.log('驗證設置結果:', {
          hasToken: !!this.token,
          hasUser: !!this.user,
          user: this.user
        })
        
        // 確保內部狀態與 localStorage 同步
        this.forceUpdateAuth()
        
        // 等待一小段時間確保 localStorage 寫入完成
        await new Promise(resolve => setTimeout(resolve, 50))
        
        // 再次驗證狀態
        console.log('最終狀態驗證:', {
          hasToken: !!this.token,
          hasUser: !!this.user,
          user: this.user,
          localStorage: {
            token: localStorage.getItem('token'),
            user: localStorage.getItem('user')
          }
        })
        
        console.log('登入完成，狀態已同步')
      }

      return data;
    } catch (error) {
      console.error('登入錯誤:', error);
      return {
        success: false,
        message: '登入失敗，請稍後再試'
      };
    }
  }

  // 用戶登出
  async logout() {
    try {
      this.clearAuth();
      return { success: true, message: '登出成功' };
    } catch (error) {
      console.error('登出錯誤:', error);
      return {
        success: false,
        message: '登出失敗'
      };
    }
  }

  // 獲取當前用戶信息（從服務器）
  async fetchCurrentUser() {
    if (!this.token) {
      console.log('沒有 token，無法獲取用戶信息')
      return null;
    }

    try {
      console.log('從服務器獲取用戶信息')
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: this.getAuthHeaders()
      });

      const data = await response.json();
      console.log('服務器返回的用戶信息:', data)

      if (data.success) {
        this.user = data.data.user;
        localStorage.setItem('user', JSON.stringify(this.user));
        console.log('用戶信息已更新:', this.user)
        return data.data.user;
      } else {
        console.log('獲取用戶信息失敗，清除認證')
        this.clearAuth();
        return null;
      }
    } catch (error) {
      console.error('獲取用戶信息錯誤:', error);
      this.clearAuth();
      return null;
    }
  }

  // 更新用戶資料
  async updateProfile(profileData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(profileData)
      });

      const data = await response.json();

      if (data.success) {
        this.user = data.data.user;
        localStorage.setItem('user', JSON.stringify(this.user));
      }

      return data;
    } catch (error) {
      console.error('更新資料錯誤:', error);
      return {
        success: false,
        message: '更新資料失敗'
      };
    }
  }

  // 更改密碼
  async changePassword(passwordData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(passwordData)
      });

      return await response.json();
    } catch (error) {
      console.error('更改密碼錯誤:', error);
      return {
        success: false,
        message: '更改密碼失敗'
      };
    }
  }

  // 檢查是否已登入
  isAuthenticated() {
    // 確保狀態是最新的
    const currentUser = this.getCurrentUser()
    const authenticated = !!this.token && !!currentUser;
    console.log('檢查認證狀態:', { hasToken: !!this.token, hasUser: !!currentUser, authenticated })
    return authenticated;
  }

  // 獲取當前用戶（本地）
  getCurrentUser() {
    console.log('獲取當前用戶:', this.user)
    // 如果內部狀態為空，嘗試從 localStorage 重新讀取
    if (!this.user) {
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        try {
          this.user = JSON.parse(storedUser)
          console.log('從 localStorage 重新讀取用戶:', this.user)
        } catch (error) {
          console.error('解析用戶數據錯誤:', error)
          this.user = null
        }
      }
    }
    
    // 確保返回的用戶信息是最新的
    if (this.user) {
      console.log('返回用戶信息:', this.user)
    } else {
      console.log('沒有用戶信息')
    }
    
    return this.user;
  }

  // 獲取用戶角色
  getUserRole() {
    // 確保用戶信息是最新的
    const currentUser = this.getCurrentUser()
    const role = currentUser?.role || 'guest';
    console.log('獲取用戶角色:', role, '用戶:', currentUser)
    return role;
  }

  // 檢查是否為管理員
  isAdmin() {
    return this.user?.role === 'admin';
  }

  // 獲取用戶權限
  getUserPermissions() {
    // 確保用戶信息是最新的
    const currentUser = this.getCurrentUser()
    console.log('獲取用戶權限 - 當前用戶:', currentUser)
    
    if (!currentUser) {
      console.log('用戶未登入，返回預設權限')
      return {
        isAuthenticated: false,
        canManageBooks: false,
        canUploadBooks: false,
        canDeleteBooks: false,
        canViewReports: false,
        canManageUsers: false,
        isAdmin: false,
        isAuthor: false,
        canViewBooks: false,
        canReadEbooks: false,
        canAccessLibrary: false
      };
    }

    const isAdmin = currentUser.role === 'admin';
    const isAuthor = currentUser.role === 'author';
    const isUser = currentUser.role === 'user';
    
    console.log('用戶角色檢查:', { isAdmin, isAuthor, isUser, role: currentUser.role })
    
    const permissions = {
      isAuthenticated: true,
      canManageBooks: isAdmin || isAuthor, // 只有管理員和作者可以管理書籍
      canUploadBooks: isAdmin || isAuthor, // 只有管理員和作者可以上傳書籍
      canDeleteBooks: isAdmin, // 只有管理員可以刪除書籍
      canViewReports: isAdmin, // 只有管理員可以查看報告
      canManageUsers: isAdmin, // 只有管理員可以管理用戶
      isAdmin: isAdmin,
      isAuthor: isAuthor,
      // 一般用戶的基本權限（只有查看和閱讀權限）
      canViewBooks: true, // 所有登入用戶都可以查看書籍
      canReadEbooks: true, // 所有登入用戶都可以閱讀電子書
      canAccessLibrary: true // 所有登入用戶都可以訪問個人書庫
    };
    
    console.log('用戶權限:', permissions)
    return permissions;
  }
  
  // 強制更新認證狀態
  forceUpdateAuth() {
    console.log('強制更新認證狀態')
    this.token = localStorage.getItem('token');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    console.log('強制更新後的狀態:', { hasToken: !!this.token, hasUser: !!this.user, user: this.user })

    // 通知全域：認證狀態可能已變更
    try {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('auth-changed', { detail: { authenticated: !!(this.token && this.user), user: this.user } }))
      }
    } catch (e) {
      console.warn('auth-changed 事件派發失敗:', e)
    }
  }

  // 管理員：獲取所有用戶
  async getAllUsers(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/auth/users?${queryString}`, {
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('獲取用戶列表錯誤:', error);
      return {
        success: false,
        message: '獲取用戶列表失敗'
      };
    }
  }

  // 管理員：更新用戶狀態
  async updateUserStatus(userId, isActive) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}/status`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ is_active: isActive })
      });

      return await response.json();
    } catch (error) {
      console.error('更新用戶狀態錯誤:', error);
      return {
        success: false,
        message: '更新用戶狀態失敗'
      };
    }
  }

  // 管理員：更新用戶角色
  async updateUserRole(userId, role) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}/role`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ role })
      });

      return await response.json();
    } catch (error) {
      console.error('更新用戶角色錯誤:', error);
      return {
        success: false,
        message: '更新用戶角色失敗'
      };
    }
  }

  // 管理員：刪除用戶
  async deleteUser(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('刪除用戶錯誤:', error);
      return {
        success: false,
        message: '刪除用戶失敗'
      };
    }
  }

  // 申請成為作者
  async applyForAuthor(applicationData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/apply-author`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(applicationData)
      });

      const data = await response.json();

      // 若後端已自動升級並回傳新的 token 與 user，立即更新本地認證狀態
      if (data?.success && data?.data?.token && data?.data?.user) {
        this.setAuth(data.data.token, data.data.user)
        this.forceUpdateAuth()
      }

      return data;
    } catch (error) {
      console.error('作者申請錯誤:', error);
      return {
        success: false,
        message: '申請提交失敗'
      };
    }
  }

  // 管理員：審核作者申請
  async reviewAuthorApplication(userId, status, reason) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/author-applications/${userId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ status, reason })
      });

      return await response.json();
    } catch (error) {
      console.error('審核作者申請錯誤:', error);
      return {
        success: false,
        message: '審核失敗'
      };
    }
  }

  // 自動登入檢查
  async checkAuth() {
    console.log('檢查認證 - token:', this.token ? '存在' : '不存在')
    
    if (!this.token) {
      console.log('沒有 token，返回 false')
      return false;
    }

    const user = await this.fetchCurrentUser();
    const isAuthenticated = !!user;
    console.log('認證檢查結果:', isAuthenticated)
    return isAuthenticated;
  }
  
  // 同步檢查認證狀態（不調用 API）
  checkAuthSync() {
    const currentUser = this.getCurrentUser()
    const authenticated = !!this.token && !!currentUser;
    console.log('同步檢查認證狀態:', { hasToken: !!this.token, hasUser: !!currentUser, authenticated })
    return authenticated;
  }
}

const authService = new AuthService();
export default authService; 