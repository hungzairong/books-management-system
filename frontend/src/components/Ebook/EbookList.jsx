import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePermissions } from '../../hooks/usePermissions'
import { PermissionButton } from '../Permission/PermissionGuard'
import bookService from '../../services/bookService'
import userBookService from '../../services/userBookService'
import classes from '../UI/Pages.module.scss'

function EbookList({ userPermissions = {} }) {
  const permissions = usePermissions(userPermissions)
  const navigate = useNavigate()
  
  // 狀態管理
  const [ebooks, setEbooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalEbooks, setTotalEbooks] = useState(0)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [categories, setCategories] = useState([])
  const [libraryStatus, setLibraryStatus] = useState({}) // 追蹤書籍在個人書庫中的狀態
  const [showOnlyMyLibrary, setShowOnlyMyLibrary] = useState(false) // 只顯示我的書庫
  
  const pageSize = 20 // 每頁顯示20個電子書

  // 載入電子書資料
  const loadEbooks = async (page = 1, search = '', category = 'all') => {
    try {
      setLoading(true)
      setError(null)

      if (showOnlyMyLibrary && userPermissions.isAuthenticated) {
        // 從個人書庫讀取
        const result = await userBookService.getMyLibrary({ page, limit: pageSize, search })
        if (!result.success) {
          throw new Error(result.message || '取得個人書庫失敗')
        }
        const booksFromLibrary = (result.data.userBooks || []).map(ub => ub.book)
        setEbooks(booksFromLibrary)
        setTotalPages(result.data.pagination.pages || 1)
        setTotalEbooks(result.data.pagination.total || booksFromLibrary.length)
        setCurrentPage(result.data.pagination.page || page)

        // 類別列表來自我的書庫
        const uniqueCategories = [...new Set(booksFromLibrary.map(b => b.category).filter(Boolean))]
        setCategories(uniqueCategories)

        // 在「我的書庫」模式下，這些書自然都在書庫中
        const statusMap = {}
        for (const book of booksFromLibrary) {
          statusMap[book.id] = true
        }
        setLibraryStatus(statusMap)
      } else {
        // 全站電子書列表
        const response = await bookService.getEbooks(page, pageSize, search, category)
        setEbooks(response.data)
        setTotalPages(response.totalPages)
        setTotalEbooks(response.total)
        setCurrentPage(response.currentPage)

        // 如果用戶已登入，檢查每本書在個人書庫中的狀態
        if (userPermissions.isAuthenticated) {
          await checkLibraryStatus(response.data)
        }
      }
    } catch (err) {
      setError('載入電子書失敗：' + err.message)
    } finally {
      setLoading(false)
    }
  }

  // 檢查書籍在個人書庫中的狀態
  const checkLibraryStatus = async (books) => {
    try {
      const statusMap = {}
      for (const book of books) {
        const result = await userBookService.checkBookInLibrary(book.id)
        statusMap[book.id] = result.inLibrary || false
      }
      setLibraryStatus(statusMap)
    } catch (error) {
      console.error('檢查書庫狀態失敗:', error)
    }
  }

  // 加入書庫
  const handleAddToLibrary = async (bookId) => {
    try {
      const result = await userBookService.addToLibrary(bookId)
      if (result.success) {
        setLibraryStatus(prev => ({
          ...prev,
          [bookId]: true
        }))
        // 顯示成功訊息
        setError(null)
      } else {
        setError('加入書庫失敗：' + result.message)
      }
    } catch (error) {
      setError('加入書庫失敗：' + error.message)
    }
  }

  // 從書庫移除
  const handleRemoveFromLibrary = async (bookId) => {
    try {
      const result = await userBookService.removeFromLibrary(bookId)
      if (result.success) {
        setLibraryStatus(prev => ({
          ...prev,
          [bookId]: false
        }))
        // 顯示成功訊息
        setError(null)
      } else {
        setError('從書庫移除失敗：' + result.message)
      }
    } catch (error) {
      setError('從書庫移除失敗：' + error.message)
    }
  }

  // 搜尋電子書
  const handleSearch = async () => {
    await loadEbooks(1, searchKeyword, selectedCategory)
  }

  // 依分類篩選
  const handleCategoryFilter = async (category) => {
    setSelectedCategory(category)
    // 「我的書庫」模式暫不支援分類參數（僅依搜尋），因此只刷新
    await loadEbooks(1, searchKeyword, category)
  }

  // 分頁處理
  const handlePageChange = (page) => {
    loadEbooks(page, searchKeyword, selectedCategory)
  }

  // 格式化價格
  const formatPrice = (price) => {
    if (!price) return '未設定'
    return `NT$ ${parseFloat(price).toLocaleString()}`
  }

  // 格式化日期
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-TW')
  }

  // 格式化檔案大小
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // 初始化載入
  useEffect(() => {
    loadEbooks(1, searchKeyword, selectedCategory)
  }, [showOnlyMyLibrary])

  useEffect(() => {
    loadEbooks(1, searchKeyword, selectedCategory)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={classes.pageContainer}>
      {/* 頁面標題和操作區 */}
      <div className={classes.pageHeader}>
        <div className={classes.headerContent}>
          <h2>📖 {showOnlyMyLibrary ? '我的書庫' : '全站電子書庫'}</h2>
          <div className={classes.headerStats}>
            <span className={classes.statItem}>
              <span className={classes.statNumber}>{totalEbooks}</span>
              <span className={classes.statLabel}>總電子書數</span>
            </span>
            <span className={classes.statItem}>
              <span className={classes.statNumber}>{categories.length}</span>
              <span className={classes.statLabel}>分類數</span>
            </span>
            <span className={classes.statItem}>
              <span className={classes.statNumber}>{currentPage}</span>
              <span className={classes.statLabel}>當前頁面</span>
            </span>
          </div>
        </div>
        
        <div className={classes.pageActions}>
          <PermissionButton
            featureName="uploadEbook"
            userPermissions={userPermissions}
            className={classes.btnPrimary}
            onClick={() => navigate('/ebooks/upload')}
          >
            📤 上傳電子書
          </PermissionButton>
        </div>
      </div>

      {/* 搜尋和篩選區 */}
      <div className={classes.searchFilterSection}>
        <div className={classes.searchBox}>
          <input
            type="text"
            placeholder="搜尋電子書標題、作者..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className={classes.searchBtn}>
            🔍 搜尋
          </button>
        </div>
        
        <div className={classes.filterSection}>
          {/* 切換是否只顯示我的書庫 */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '12px' }}>
            <input
              type="checkbox"
              checked={showOnlyMyLibrary}
              onChange={(e) => setShowOnlyMyLibrary(e.target.checked)}
            />
            只顯示我的書庫
          </label>

          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryFilter(e.target.value)}
            className="category-filter"
          >
            <option value="all">所有分類</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 錯誤訊息 */}
      {error && (
        <div className={classes.errorMessage}>
          <span>❌ {error}</span>
          <button onClick={() => setError(null)} className={classes.closeError}>✕</button>
        </div>
      )}

      {/* 電子書列表 */}
      <div className="ebooks-content">
        {loading ? (
          <div className={classes.loadingContainer}>
            <div className={classes.loadingSpinner}>載入中...</div>
          </div>
        ) : ebooks.length === 0 ? (
          <div className={classes.emptyState}>
            <div className={classes.emptyIcon}>📖</div>
            <h3>目前沒有電子書</h3>
            <p>開始上傳您的第一本電子書吧！</p>
            {permissions.canUseFeature('uploadEbook') && (
              <button 
                onClick={() => navigate('/ebooks/upload')}
                className={classes.btnPrimary}
              >
                📤 上傳電子書
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={classes.ebooksGrid}>
              {ebooks.map(book => (
                <div key={book.id} className={classes.ebookCard}>
                  <div className={classes.ebookHeader}>
                    <h3 className={classes.ebookTitle} data-title={book.title}>{book.title}</h3>
                  </div>
                  
                  <div className={classes.ebookInfo}>
                    <p className={classes.ebookAuthor}>👤 {book.author}</p>
                    {book.isbn && <p className="ebook-isbn">📖 ISBN: {book.isbn}</p>}
                    {book.price && <p className={classes.ebookPrice}>💰 {formatPrice(book.price)}</p>}
                    {book.category && <p className={classes.ebookCategory}>🏷️ {book.category}</p>}
                    {book.description && (
                      <p className={classes.ebookDescription}>{book.description}</p>
                    )}
                    
                    {/* 電子書檔案資訊 */}
                    <div className={classes.ebookFileInfo}>
                      <p className={classes.ebookFilename}>📄 檔案：{book.ebook_filename}</p>
                      <p className={classes.ebookSize}>📏 大小：{formatFileSize(book.ebook_size)}</p>
                    </div>
                  </div>
                  
                  <div className={classes.ebookFooter}>
                    <span className={classes.ebookDate}>
                      建立於 {formatDate(book.created_at)}
                    </span>
                    
                    {/* 電子書操作按鈕 */}
                    <div className={classes.ebookActions}>
                      <button
                        onClick={() => navigate(`/ebooks/${book.id}/read`)}
                        className={classes.btnReadEbook}
                        title="閱讀電子書"
                      >
                        📖 閱讀
                      </button>
                      <button
                        onClick={() => bookService.downloadEbook(book.id)}
                        className={classes.btnDownloadEbook}
                        title="下載電子書"
                      >
                        📥 下載
                      </button>
                      
                      {/* 加入書庫按鈕 - 只有登入用戶才顯示 */}
                      {userPermissions.isAuthenticated && (
                        libraryStatus[book.id] ? (
                          <button
                            onClick={() => handleRemoveFromLibrary(book.id)}
                            className={`${classes.btnLibrary} ${classes.btnRemoveFromLibrary}`}
                            title="從書櫃中移除"
                          >
                            ❌ 從書櫃中移除
                          </button>
                        ) : (
                          <button
                            onClick={() => handleAddToLibrary(book.id)}
                            className={`${classes.btnLibrary} ${classes.btnAddToLibrary}`}
                            title="加入書庫"
                          >
                            📚 加入書庫
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 分頁控制 */}
            {totalPages > 1 && (
              <div className={classes.pagination}>
                <button 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={classes.paginationBtn}
                >
                  ← 上一頁
                </button>
                
                <div className={classes.paginationInfo}>
                  第 {currentPage} 頁，共 {totalPages} 頁
                  （共 {totalEbooks} 本電子書）
                </div>
                
                <button 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={classes.paginationBtn}
                >
                  下一頁 →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default EbookList 