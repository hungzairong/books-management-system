// 書籍服務 - 處理與後端 API 的交互
import authService from './authService'
const API_BASE_URL = 'http://localhost:3000/api'

class BookService {
  // 取得所有書籍
  async getAllBooks() {
    try {
      const response = await fetch(`${API_BASE_URL}/books`, {
        headers: authService.getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '取得書籍失敗')
      }
    } catch (error) {
      console.error('取得書籍錯誤:', error)
      throw error
    }
  }

  // 取得電子書列表（分頁）
  async getEbooks(page = 1, pageSize = 20, search = '', category = 'all') {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        search: search,
        category: category
      })
      
      const response = await fetch(`${API_BASE_URL}/books/ebooks?${params}`, {
        headers: authService.getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '取得電子書失敗')
      }
    } catch (error) {
      console.error('取得電子書錯誤:', error)
      throw error
    }
  }

  // 取得單一書籍
  async getBook(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}`)
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '取得書籍失敗')
      }
    } catch (error) {
      console.error('取得書籍錯誤:', error)
      throw error
    }
  }

  // 新增書籍
  async createBook(bookData) {
    try {
      const response = await fetch(`${API_BASE_URL}/books`, {
        method: 'POST',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify(bookData)
      })
      
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '新增書籍失敗')
      }
    } catch (error) {
      console.error('新增書籍錯誤:', error)
      throw error
    }
  }

  // 更新書籍
  async updateBook(id, bookData) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}`, {
        method: 'PUT',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify(bookData)
      })
      
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '更新書籍失敗')
      }
    } catch (error) {
      console.error('更新書籍錯誤:', error)
      throw error
    }
  }

  // 刪除書籍
  async deleteBook(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}`, {
        method: 'DELETE',
        headers: authService.getAuthHeaders()
      })
      
      const data = await response.json()
      
      if (data.success) {
        return true
      } else {
        throw new Error(data.message || '刪除書籍失敗')
      }
    } catch (error) {
      console.error('刪除書籍錯誤:', error)
      throw error
    }
  }

  // 搜尋書籍
  async searchBooks(keyword) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/search/${encodeURIComponent(keyword)}`, {
        headers: authService.getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '搜尋書籍失敗')
      }
    } catch (error) {
      console.error('搜尋書籍錯誤:', error)
      throw error
    }
  }

  // 依分類取得書籍
  async getBooksByCategory(category) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/category/${encodeURIComponent(category)}`, {
        headers: authService.getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '取得分類書籍失敗')
      }
    } catch (error) {
      console.error('取得分類書籍錯誤:', error)
      throw error
    }
  }

  // 上傳電子書檔案
  async uploadEbook(id, file) {
    try {
      const formData = new FormData()
      formData.append('ebook', file)
      
      const response = await fetch(`${API_BASE_URL}/books/${id}/upload-ebook`, {
        method: 'POST',
        // 注意：不要手動設置 Content-Type，讓瀏覽器自動帶 boundary
        headers: {
          Authorization: `Bearer ${authService.token}`
        },
        body: formData
      })
      
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '上傳電子書失敗')
      }
    } catch (error) {
      console.error('上傳電子書錯誤:', error)
      throw error
    }
  }

  // 下載電子書檔案
  async downloadEbook(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}/download-ebook`, {
        headers: {
          Authorization: `Bearer ${authService.token}`
        }
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || '下載電子書失敗')
      }
      
      // 取得檔案名稱
      const contentDisposition = response.headers.get('content-disposition')
      let filename = 'ebook.txt'
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/)
        if (filenameMatch) {
          filename = filenameMatch[1]
        }
      }
      
      // 建立下載連結
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      return true
    } catch (error) {
      console.error('下載電子書錯誤:', error)
      throw error
    }
  }

  // 讀取電子書內容
  async readEbook(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}/read-ebook`, {
        headers: {
          Authorization: `Bearer ${authService.token}`
        }
      })
      const data = await response.json()
      
      if (data.success) {
        return data
      } else {
        throw new Error(data.message || '讀取電子書失敗')
      }
    } catch (error) {
      console.error('讀取電子書錯誤:', error)
      throw error
    }
  }

  // 刪除電子書檔案
  async deleteEbook(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}/delete-ebook`, {
        method: 'DELETE',
        headers: authService.getAuthHeaders()
      })
      
      const data = await response.json()
      
      if (data.success) {
        return true
      } else {
        throw new Error(data.message || '刪除電子書失敗')
      }
    } catch (error) {
      console.error('刪除電子書錯誤:', error)
      throw error
    }
  }

  // 更新電子書內容
  async updateEbookContent(id, content) {
    try {
      const response = await fetch(`${API_BASE_URL}/books/${id}/update-content`, {
        method: 'PUT',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify({ content })
      })
      
      const data = await response.json()
      
      if (data.success) {
        return data.data
      } else {
        throw new Error(data.message || '更新電子書內容失敗')
      }
    } catch (error) {
      console.error('更新電子書內容錯誤:', error)
      throw error
    }
  }
}

export default new BookService() 