const express = require('express');
const router = express.Router();
const { User, AuditLog } = require('../models');
const { generateToken, authenticate, requireRole, auditLog } = require('../middleware/auth');
const { Op } = require('sequelize');

// 用戶註冊
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 驗證輸入
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: '請提供用戶名、電子郵件和密碼'
      });
    }

    // 檢查用戶名和電子郵件是否已存在
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ username }, { email }]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '用戶名或電子郵件已存在'
      });
    }

    // 創建新用戶
    const user = await User.create({
      username,
      email,
      password,
      role: 'user' // 預設為一般用戶
    });

    // 生成 JWT Token
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: '註冊成功',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('註冊錯誤:', error);
    res.status(500).json({
      success: false,
      message: '註冊失敗',
      error: error.message
    });
  }
});

// 用戶登入
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 驗證輸入
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '請提供用戶名和密碼'
      });
    }

    // 查找用戶
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { username },
          { email: username }
        ]
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用戶名或密碼錯誤'
      });
    }

    // 驗證密碼
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '用戶名或密碼錯誤'
      });
    }

    // 檢查用戶是否啟用
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: '帳戶已被停用'
      });
    }

    // 更新最後登入時間
    await user.update({ last_login: new Date() });

    // 生成 JWT Token
    const token = generateToken(user);

    res.json({
      success: true,
      message: '登入成功',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('登入錯誤:', error);
    res.status(500).json({
      success: false,
      message: '登入失敗',
      error: error.message
    });
  }
});

// 獲取當前用戶資訊
router.get('/me', authenticate, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user.toJSON()
      }
    });
  } catch (error) {
    console.error('獲取用戶資訊錯誤:', error);
    res.status(500).json({
      success: false,
      message: '獲取用戶資訊失敗',
      error: error.message
    });
  }
});

// 更新用戶資料
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { username, email, profile } = req.body;
    const updateData = {};

    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (profile) updateData.profile = profile;

    await req.user.update(updateData);

    res.json({
      success: true,
      message: '資料更新成功',
      data: {
        user: req.user.toJSON()
      }
    });
  } catch (error) {
    console.error('更新用戶資料錯誤:', error);
    res.status(500).json({
      success: false,
      message: '更新資料失敗',
      error: error.message
    });
  }
});

// 申請成為作者（簡化版：勾選條款即立即升級）
router.post('/apply-author', authenticate, async (req, res) => {
  try {
    const { reason, portfolio, experience, termsAccepted } = req.body;

    // 需要勾選條款
    if (!termsAccepted) {
      return res.status(400).json({
        success: false,
        message: '請先勾選同意條款'
      });
    }

    // 檢查角色
    if (req.user.role === 'author') {
      return res.status(400).json({
        success: false,
        message: '您已經是作者了'
      });
    }
    if (req.user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: '管理員不需要申請作者權限'
      });
    }

    // 寫入審計日誌（保留原申請資料）
    const applicationData = {
      user_id: req.user.id,
      reason: reason || '',
      portfolio: portfolio || '',
      experience: experience || '',
      status: 'approved',
      applied_at: new Date(),
      approved_at: new Date()
    };
    await AuditLog.create({
      user_id: req.user.id,
      action: 'AUTHOR_APPLICATION_AUTO_APPROVED',
      resource_type: 'author_application',
      resource_id: req.user.id,
      details: applicationData,
      ip_address: req.ip || req.connection.remoteAddress,
      user_agent: req.get('User-Agent'),
      status: 'success'
    });

    // 立即將用戶升級為作者
    await req.user.update({ role: 'author' });

    // 重新簽發 Token（包含新角色）
    const token = generateToken(req.user);

    res.json({
      success: true,
      message: '恭喜！已升級為作者',
      data: {
        user: req.user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('作者申請錯誤:', error);
    res.status(500).json({
      success: false,
      message: '申請提交失敗',
      error: error.message
    });
  }
});

// 管理員：審核作者申請
router.put('/author-applications/:userId', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, reason } = req.body; // status: 'approved' or 'rejected'

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '無效的審核狀態'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用戶不存在'
      });
    }

    if (status === 'approved') {
      await user.update({ role: 'author' });
    }

    // 記錄審核結果
    await AuditLog.create({
      user_id: req.user.id,
      action: 'AUTHOR_APPLICATION_REVIEW',
      resource_type: 'author_application',
      resource_id: userId,
      details: { status, reason, reviewed_by: req.user.id },
      ip_address: req.ip || req.connection.remoteAddress,
      user_agent: req.get('User-Agent'),
      status: 'success'
    });

    res.json({
      success: true,
      message: `作者申請已${status === 'approved' ? '批准' : '拒絕'}`,
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('審核作者申請錯誤:', error);
    res.status(500).json({
      success: false,
      message: '審核失敗',
      error: error.message
    });
  }
});

// 更改密碼
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: '請提供當前密碼和新密碼'
      });
    }

    // 驗證當前密碼
    const isValidPassword = await req.user.validatePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: '當前密碼錯誤'
      });
    }

    // 更新密碼
    await req.user.update({ password: newPassword });

    res.json({
      success: true,
      message: '密碼更改成功'
    });
  } catch (error) {
    console.error('更改密碼錯誤:', error);
    res.status(500).json({
      success: false,
      message: '更改密碼失敗',
      error: error.message
    });
  }
});

// 管理員：獲取所有用戶列表
router.get('/users', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        users: users.map(user => user.toJSON()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('獲取用戶列表錯誤:', error);
    res.status(500).json({
      success: false,
      message: '獲取用戶列表失敗',
      error: error.message
    });
  }
});

// 管理員：更新用戶狀態
router.put('/users/:id/status', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用戶不存在'
      });
    }

    await user.update({ is_active });

    res.json({
      success: true,
      message: '用戶狀態更新成功',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('更新用戶狀態錯誤:', error);
    res.status(500).json({
      success: false,
      message: '更新用戶狀態失敗',
      error: error.message
    });
  }
});

// 管理員：更新用戶角色
router.put('/users/:id/role', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['admin', 'author', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: '無效的角色'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用戶不存在'
      });
    }

    await user.update({ role });

    res.json({
      success: true,
      message: '用戶角色更新成功',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('更新用戶角色錯誤:', error);
    res.status(500).json({
      success: false,
      message: '更新用戶角色失敗',
      error: error.message
    });
  }
});

// 管理員：刪除用戶
router.delete('/users/:id', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用戶不存在'
      });
    }

    // 防止刪除自己
    if (user.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: '無法刪除自己的帳戶'
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: '用戶刪除成功'
    });
  } catch (error) {
    console.error('刪除用戶錯誤:', error);
    res.status(500).json({
      success: false,
      message: '刪除用戶失敗',
      error: error.message
    });
  }
});

module.exports = router;
