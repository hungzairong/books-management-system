const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. 修改 users 表的 role 欄位，添加 'author' 選項
    await queryInterface.changeColumn('users', 'role', {
      type: DataTypes.ENUM('admin', 'author', 'user'),
      defaultValue: 'user',
      allowNull: false
    });

    // 2. 修改 books 表，添加 author_id 欄位
    await queryInterface.addColumn('books', 'author_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    // 3. 將現有的 author 欄位重命名為 author_name
    await queryInterface.renameColumn('books', 'author', 'author_name');

    console.log('✅ 作者角色系統遷移完成');
    console.log('   - 添加了 author 角色選項');
    console.log('   - 添加了 author_id 外鍵關聯');
    console.log('   - 重命名 author 欄位為 author_name');
  },

  down: async (queryInterface, Sequelize) => {
    // 回滾操作
    // 1. 移除 author_id 欄位
    await queryInterface.removeColumn('books', 'author_id');

    // 2. 將 author_name 重命名回 author
    await queryInterface.renameColumn('books', 'author_name', 'author');

    // 3. 修改 role 欄位，移除 'author' 選項
    await queryInterface.changeColumn('users', 'role', {
      type: DataTypes.ENUM('admin', 'user'),
      defaultValue: 'user',
      allowNull: false
    });

    console.log('✅ 作者角色系統遷移已回滾');
  }
};
