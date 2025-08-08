'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Book extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // 書籍與作者的關聯
      Book.belongsTo(models.User, { 
        foreignKey: 'author_id', 
        as: 'author' 
      });
    }
  }
  Book.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    author_name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    author_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    isbn: {
      type: DataTypes.STRING,
      allowNull: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // 新增電子書相關欄位
    ebook_file: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: '電子書檔案路徑'
    },
    ebook_filename: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: '電子書檔案名稱'
    },
    ebook_size: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '電子書檔案大小（bytes）'
    },
    has_ebook: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否有電子書'
    }
  }, {
    sequelize,
    modelName: 'Book',
    tableName: 'books',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
  return Book;
}; 