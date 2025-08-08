'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class UserBook extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // 用戶書庫與用戶的關聯
      UserBook.belongsTo(models.User, { 
        foreignKey: 'user_id', 
        as: 'user' 
      });
      
      // 用戶書庫與書籍的關聯
      UserBook.belongsTo(models.Book, { 
        foreignKey: 'book_id', 
        as: 'book' 
      });
    }
  }

  UserBook.init({
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    book_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'books',
        key: 'id'
      }
    },
    is_favorite: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    reading_progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
        max: 100
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 5
      }
    },
    added_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'UserBook',
    tableName: 'user_books',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'book_id']
      }
    ]
  });

  return UserBook;
};
