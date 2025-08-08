'use strict';

const fs = require('fs'); // 檔案系統模組  
const path = require('path'); // 路徑模組
const Sequelize = require('sequelize'); // 序號模組
const process = require('process'); // 進程模組
const basename = path.basename(__filename); // 檔案名稱
const env = process.env.NODE_ENV || 'development'; // 環境變數
const config = require(__dirname + '/../config/config.json')[env]; // 配置檔案
const db = {}; // 資料庫物件

let sequelize; // 序號
if (config.use_env_variable) { // 如果使用環境變數
  sequelize = new Sequelize(process.env[config.use_env_variable], config); // 創建序號
} else { // 如果沒有使用環境變數
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });
 
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
