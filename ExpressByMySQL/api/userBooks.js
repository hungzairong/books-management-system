const express = require('express');
const router = express.Router();
const { UserBook, Book, User } = require('../models');
const { authenticate, requireRole } = require('../middleware/auth');
const { Op } = require('sequelize');

// 獲取用戶的個人書庫
router.get('/my-library', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', favorite = null, book_id = null } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { user_id: req.user.id };
    
    if (favorite !== null) {
      whereClause.is_favorite = favorite === 'true';
    }

    if (book_id) {
      whereClause.book_id = parseInt(book_id);
    }

    const { count, rows: userBooks } = await UserBook.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Book,
          as: 'book',
          where: search ? {
            [Op.or]: [
              { title: { [Op.like]: `%${search}%` } },
              { author_name: { [Op.like]: `%${search}%` } }
            ]
          } : undefined,
          required: !!search
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['added_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        userBooks: userBooks.map(ub => ({
          ...ub.toJSON(),
          book: ub.book
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('獲取個人書庫錯誤:', error);
    res.status(500).json({
      success: false,
      message: '獲取個人書庫失敗',
      error: error.message
    });
  }
});

// 添加書籍到個人書庫
router.post('/add-to-library', authenticate, async (req, res) => {
  try {
    const { book_id } = req.body;

    if (!book_id) {
      return res.status(400).json({
        success: false,
        message: '請提供書籍ID'
      });
    }

    // 檢查書籍是否存在
    const book = await Book.findByPk(book_id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: '書籍不存在'
      });
    }

    // 檢查是否已經在書庫中
    const existingUserBook = await UserBook.findOne({
      where: {
        user_id: req.user.id,
        book_id: book_id
      }
    });

    if (existingUserBook) {
      return res.status(400).json({
        success: false,
        message: '此書籍已在您的書庫中'
      });
    }

    // 添加到書庫
    const userBook = await UserBook.create({
      user_id: req.user.id,
      book_id: book_id,
      is_favorite: false,
      reading_progress: 0
    });

    res.status(201).json({
      success: true,
      message: '書籍已添加到書庫',
      data: {
        userBook: userBook.toJSON(),
        book: book.toJSON()
      }
    });
  } catch (error) {
    console.error('添加書籍到書庫錯誤:', error);
    res.status(500).json({
      success: false,
      message: '添加書籍失敗',
      error: error.message
    });
  }
});

// 從書庫移除書籍
router.delete('/remove-from-library/:book_id', authenticate, async (req, res) => {
  try {
    const { book_id } = req.params;

    const userBook = await UserBook.findOne({
      where: {
        user_id: req.user.id,
        book_id: book_id
      }
    });

    if (!userBook) {
      return res.status(404).json({
        success: false,
        message: '此書籍不在您的書庫中'
      });
    }

    await userBook.destroy();

    res.json({
      success: true,
      message: '書籍已從書庫移除'
    });
  } catch (error) {
    console.error('從書庫移除書籍錯誤:', error);
    res.status(500).json({
      success: false,
      message: '移除書籍失敗',
      error: error.message
    });
  }
});

// 更新書籍狀態（珍藏、閱讀進度、評分、筆記）
router.put('/update-book/:book_id', authenticate, async (req, res) => {
  try {
    const { book_id } = req.params;
    const { is_favorite, reading_progress, rating, notes } = req.body;

    const userBook = await UserBook.findOne({
      where: {
        user_id: req.user.id,
        book_id: book_id
      }
    });

    if (!userBook) {
      return res.status(404).json({
        success: false,
        message: '此書籍不在您的書庫中'
      });
    }

    const updateData = {};
    if (is_favorite !== undefined) updateData.is_favorite = is_favorite;
    if (reading_progress !== undefined) updateData.reading_progress = reading_progress;
    if (rating !== undefined) updateData.rating = rating;
    if (notes !== undefined) updateData.notes = notes;

    await userBook.update(updateData);

    res.json({
      success: true,
      message: '書籍狀態更新成功',
      data: {
        userBook: userBook.toJSON()
      }
    });
  } catch (error) {
    console.error('更新書籍狀態錯誤:', error);
    res.status(500).json({
      success: false,
      message: '更新書籍狀態失敗',
      error: error.message
    });
  }
});

// 獲取用戶的珍藏書籍
router.get('/favorites', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: userBooks } = await UserBook.findAndCountAll({
      where: {
        user_id: req.user.id,
        is_favorite: true
      },
      include: [
        {
          model: Book,
          as: 'book'
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['added_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        userBooks: userBooks.map(ub => ({
          ...ub.toJSON(),
          book: ub.book
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
          console.error('獲取珍藏書籍錯誤:', error);
      res.status(500).json({
        success: false,
        message: '獲取珍藏書籍失敗',
      error: error.message
    });
  }
});

// 獲取用戶的閱讀統計
router.get('/reading-stats', authenticate, async (req, res) => {
  try {
    const userBooks = await UserBook.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: Book,
          as: 'book'
        }
      ]
    });

    const stats = {
      totalBooks: userBooks.length,
      favoriteBooks: userBooks.filter(ub => ub.is_favorite).length,
      completedBooks: userBooks.filter(ub => ub.reading_progress === 100).length,
      inProgressBooks: userBooks.filter(ub => ub.reading_progress > 0 && ub.reading_progress < 100).length,
      averageRating: 0,
      totalPages: 0
    };

    // 計算平均評分
    const ratedBooks = userBooks.filter(ub => ub.rating);
    if (ratedBooks.length > 0) {
      const totalRating = ratedBooks.reduce((sum, ub) => sum + ub.rating, 0);
      stats.averageRating = (totalRating / ratedBooks.length).toFixed(1);
    }

    res.json({
      success: true,
      data: {
        stats
      }
    });
  } catch (error) {
    console.error('獲取閱讀統計錯誤:', error);
    res.status(500).json({
      success: false,
      message: '獲取閱讀統計失敗',
      error: error.message
    });
  }
});

// 管理員：獲取所有用戶的書庫統計
router.get('/admin/stats', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const stats = await UserBook.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'role']
        },
        {
          model: Book,
          as: 'book',
          attributes: ['id', 'title', 'author']
        }
      ]
    });

    const userStats = {};
    stats.forEach(userBook => {
      const userId = userBook.user_id;
      if (!userStats[userId]) {
        userStats[userId] = {
          user: userBook.user.toJSON(),
          totalBooks: 0,
          favoriteBooks: 0,
          completedBooks: 0,
          averageRating: 0,
          ratings: []
        };
      }

      userStats[userId].totalBooks++;
      if (userBook.is_favorite) userStats[userId].favoriteBooks++;
      if (userBook.reading_progress === 100) userStats[userId].completedBooks++;
      if (userBook.rating) userStats[userId].ratings.push(userBook.rating);
    });

    // 計算平均評分
    Object.values(userStats).forEach(stat => {
      if (stat.ratings.length > 0) {
        const totalRating = stat.ratings.reduce((sum, rating) => sum + rating, 0);
        stat.averageRating = (totalRating / stat.ratings.length).toFixed(1);
      }
      delete stat.ratings;
    });

    res.json({
      success: true,
      data: {
        userStats: Object.values(userStats)
      }
    });
  } catch (error) {
    console.error('獲取管理員統計錯誤:', error);
    res.status(500).json({
      success: false,
      message: '獲取統計失敗',
      error: error.message
    });
  }
});

module.exports = router;
