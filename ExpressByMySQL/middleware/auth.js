const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { AuditLog } = require('../models');

// JWT 密鑰（在生產環境中應該使用環境變數）
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// 生成 JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      email: user.email, 
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// 驗證 JWT Token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// 認證中間件
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供認證令牌'
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: '無效的認證令牌'
      });
    }

    // 檢查用戶是否存在且啟用
    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_active) {
      return res.status(401).json({
        success: false,
        message: '用戶不存在或已被停用'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('認證錯誤:', error);
    return res.status(500).json({
      success: false,
      message: '認證過程發生錯誤'
    });
  }
};

// 權限檢查中間件
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '需要認證'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: '權限不足'
      });
    }

    next();
  };
};

// 審計日誌中間件
const auditLog = async (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    // 記錄審計日誌
    if (req.user) {
      const logData = {
        user_id: req.user.id,
        action: req.method + ' ' + req.originalUrl,
        resource_type: req.baseUrl.replace('/api/', ''),
        resource_id: req.params.id || null,
        details: {
          method: req.method,
          url: req.originalUrl,
          body: req.body,
          query: req.query,
          response: JSON.parse(data)
        },
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.get('User-Agent'),
        status: res.statusCode < 400 ? 'success' : 'failure'
      };

      AuditLog.create(logData).catch(err => {
        console.error('審計日誌記錄失敗:', err);
      });
    }

    originalSend.call(this, data);
  };

  next();
};

// 可選認證中間件（用於某些端點）
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      if (decoded) {
        const user = await User.findByPk(decoded.id);
        if (user && user.is_active) {
          req.user = user;
        }
      }
    }

    next();
  } catch (error) {
    console.error('可選認證錯誤:', error);
    next();
  }
};

module.exports = {
  generateToken,
  verifyToken,
  authenticate,
  requireRole,
  auditLog,
  optionalAuth,
  JWT_SECRET
};
