require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const { connectDB, disconnectDB } = require('./config/database');
const { initRedis } = require('./config/redis');
const { initElasticsearch } = require('./config/elasticsearch');

// 导入路由
const authRoutes = require('./routes/auth');
const resourceRoutes = require('./routes/resources');
const uploadRoutes = require('./routes/upload');
const downloadRoutes = require('./routes/download');
const searchRoutes = require('./routes/search');
const academicRoutes = require('./routes/academic');
const userRoutes = require('./routes/users');

// 导入中间件
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();
const PORT = process.env.PORT || 3000;

// 安全中间件
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS配置
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: process.env.CORS_CREDENTIALS === 'true',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 压缩响应
app.use(compression());

// 日志中间件
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 解析中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie 解析
app.use(cookieParser());

// Session 配置
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-session-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true,
    maxAge: 10 * 60 * 1000, // 10 minutes
    sameSite: 'lax'
  }
}));

// 静态文件服务（用于已上传的文件）
app.use('/uploads', express.static(process.env.UPLOAD_DIR || './uploads', {
  maxAge: '7d', // 缓存7天
  etag: true,
  lastModified: true
}));

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/download', downloadRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/users', userRoutes);

// 根路由
app.get('/api', (req, res) => {
  res.json({
    message: '大学校内资源共享平台 API',
    version: '1.0.0',
    database: 'MongoDB',
    endpoints: {
      auth: '/api/auth',
      resources: '/api/resources',
      upload: '/api/upload',
      download: '/api/download',
      search: '/api/search',
      academic: '/api/academic',
      users: '/api/users'
    }
  });
});

// 404处理
app.use(notFound);

// 错误处理
app.use(errorHandler);

// 启动服务器
async function startServer() {
  try {
    // 连接MongoDB
    await connectDB();

    // 初始化Redis
    const redis = await initRedis();
    if (redis) {
      console.log('[OK] Redis connected');
    } else {
      console.warn('[WARN] Redis connection failed, caching disabled');
    }

    // 初始化Elasticsearch
    const es = await initElasticsearch();
    if (es) {
      console.log('[OK] Elasticsearch connected');
    } else {
      console.warn('[WARN] Elasticsearch connection failed, using database search');
    }

    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log('=================================');
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`URL: ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
      console.log(`Database: MongoDB`);
      console.log('=================================');
    });

  } catch (error) {
    console.error('[ERROR] Failed to start server:', error);
    process.exit(1);
  }
}

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  await disconnectDB();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, shutting down gracefully...');
  await disconnectDB();
  process.exit(0);
});

// 未捕获的异常
process.on('uncaughtException', (error) => {
  console.error('[ERROR] Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[ERROR] Unhandled Promise Rejection:', reason);
});

startServer();

module.exports = app;
