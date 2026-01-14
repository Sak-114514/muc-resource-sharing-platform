const redis = require('redis');

let client = null;

async function initRedis() {
  try {
    client = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT || 6379,
        reconnectStrategy: false // 禁用自动重连
      },
      password: process.env.REDIS_PASSWORD || undefined,
      database: process.env.REDIS_DB || 0
    });

    client.on('error', (err) => {
      console.error('Redis客户端错误:', err);
    });

    client.on('connect', () => {
      console.log('Redis已连接');
    });

    await client.connect();
    return client;
  } catch (error) {
    console.error('Redis连接失败:', error.message);
    // 连接失败时清除客户端，防止后台重连
    client = null;
    return null;
  }
}

function getRedisClient() {
  return client;
}

async function getCached(key) {
  if (!client) return null;
  try {
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('获取缓存失败:', error);
    return null;
  }
}

async function setCached(key, value, ttl = 3600) {
  if (!client) return false;
  try {
    await client.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('设置缓存失败:', error);
    return false;
  }
}

async function deleteCached(key) {
  if (!client) return false;
  try {
    await client.del(key);
    return true;
  } catch (error) {
    console.error('删除缓存失败:', error);
    return false;
  }
}

async function deleteCachedPattern(pattern) {
  if (!client) return false;
  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
    return true;
  } catch (error) {
    console.error('批量删除缓存失败:', error);
    return false;
  }
}

module.exports = {
  initRedis,
  getRedisClient,
  getCached,
  setCached,
  deleteCached,
  deleteCachedPattern
};
