const mongoose = require('mongoose');

let isConnected = false;

/**
 * 连接MongoDB数据库
 */
async function connectDB() {
  if (isConnected) {
    console.log('MongoDB已连接');
    return mongoose.connection;
  }

  try {
    const options = {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    await mongoose.connect(process.env.MONGODB_URI, options);

    isConnected = true;
    console.log('✓ MongoDB连接成功');

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB连接错误:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB断开连接');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB重新连接');
      isConnected = true;
    });

    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB连接失败:', error);
    throw error;
  }
}

/**
 * 断开MongoDB连接
 */
async function disconnectDB() {
  if (isConnected) {
    await mongoose.connection.close();
    isConnected = false;
    console.log('MongoDB连接已关闭');
  }
}

/**
 * 获取数据库连接状态
 */
function getDBStatus() {
  return {
    isConnected,
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host,
    name: mongoose.connection.name
  };
}

module.exports = {
  connectDB,
  disconnectDB,
  getDBStatus,
  mongoose
};
