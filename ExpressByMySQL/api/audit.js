const express = require('express')
const router = express.Router()

// 模擬審計資料庫
let auditLogs = []

// 記錄審計事件
router.post('/log', (req, res) => {
  try {
    const {
      type,           // 事件類型：PERMISSION_DENIED, PERMISSION_GRANTED, ROLE_SWITCH
      path,           // 訪問路徑
      userPermissions, // 用戶權限
      userId,         // 用戶ID
      oldRole,        // 舊角色（角色切換時）
      newRole,        // 新角色（角色切換時）
      userAgent,      // 用戶代理
      timestamp       // 時間戳
    } = req.body

    const auditEvent = {
      id: Date.now(),
      type,
      path,
      userPermissions,
      userId,
      oldRole,
      newRole,
      userAgent,
      timestamp: timestamp || new Date().toISOString(),
      ip: req.ip,
      method: req.method
    }

    // 儲存到審計日誌
    auditLogs.push(auditEvent)

    // 實際應用中會儲存到資料庫
    console.log('📝 審計事件已記錄:', auditEvent.type)

    res.json({
      success: true,
      message: '審計事件已記錄',
      eventId: auditEvent.id
    })
  } catch (error) {
    console.error('審計記錄錯誤:', error)
    res.status(500).json({
      success: false,
      message: '審計記錄失敗',
      error: error.message
    })
  }
})

// 獲取審計日誌
router.get('/logs', (req, res) => {
  try {
    const { 
      type, 
      userId, 
      startDate, 
      endDate, 
      limit = 100 
    } = req.query

    let filteredLogs = [...auditLogs]

    // 根據條件篩選
    if (type) {
      filteredLogs = filteredLogs.filter(log => log.type === type)
    }
    if (userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === userId)
    }
    if (startDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp >= startDate)
    }
    if (endDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp <= endDate)
    }

    // 限制返回數量
    filteredLogs = filteredLogs.slice(-limit)

    res.json({
      success: true,
      logs: filteredLogs,
      total: filteredLogs.length
    })
  } catch (error) {
    console.error('獲取審計日誌錯誤:', error)
    res.status(500).json({
      success: false,
      message: '獲取審計日誌失敗',
      error: error.message
    })
  }
})

// 獲取審計統計
router.get('/stats', (req, res) => {
  try {
    const stats = {
      totalEvents: auditLogs.length,
      permissionDenied: auditLogs.filter(log => log.type === 'PERMISSION_DENIED').length,
      permissionGranted: auditLogs.filter(log => log.type === 'PERMISSION_GRANTED').length,
      roleSwitches: auditLogs.filter(log => log.type === 'ROLE_SWITCH').length,
      recentEvents: auditLogs.slice(-10) // 最近10個事件
    }

    res.json({
      success: true,
      stats
    })
  } catch (error) {
    console.error('獲取審計統計錯誤:', error)
    res.status(500).json({
      success: false,
      message: '獲取審計統計失敗',
      error: error.message
    })
  }
})

module.exports = router 