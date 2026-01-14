const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 确保上传目录存在
const uploadDir = process.env.UPLOAD_DIR || './uploads';
const dirs = [
  uploadDir,
  path.join(uploadDir, 'documents'),
  path.join(uploadDir, 'images'),
  path.join(uploadDir, 'thumbnails'),
  path.join(uploadDir, 'audio'),
  path.join(uploadDir, 'video')
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 存储配置
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // 根据文件类型选择目录
    const ext = path.extname(file.originalname).toLowerCase();
    const imageTypes = process.env.ALLOWED_IMAGE_TYPES?.split(',') || [
      '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'
    ];
    const audioTypes = process.env.ALLOWED_AUDIO_TYPES?.split(',') || [
      '.m4a', '.amr', '.mp3', '.wav', '.aac', '.ogg'
    ];
    const videoTypes = process.env.ALLOWED_VIDEO_TYPES?.split(',') || [
      '.mp4', '.mov', '.avi', '.mkv', '.flv', '.wmv'
    ];

    if (imageTypes.includes(ext)) {
      cb(null, path.join(uploadDir, 'images'));
    } else if (audioTypes.includes(ext)) {
      cb(null, path.join(uploadDir, 'audio'));
    } else if (videoTypes.includes(ext)) {
      cb(null, path.join(uploadDir, 'video'));
    } else {
      cb(null, path.join(uploadDir, 'documents'));
    }
  },
  filename: function (req, file, cb) {
    // 生成唯一文件名: 时间戳 + 随机数 + 原始扩展名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    // 保留原始文件名（清理特殊字符）
    const safeBasename = basename.replace(/[^a-zA-Z0-9\u4e00-\u9fa5._-]/g, '_');
    cb(null, `${safeBasename}-${uniqueSuffix}${ext}`);
  }
});

// 文件过滤器
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();

  const allowedTypes = [
    ...(process.env.ALLOWED_DOCUMENT_TYPES?.split(',') || []),
    ...(process.env.ALLOWED_IMAGE_TYPES?.split(',') || []),
    ...(process.env.ALLOWED_ARCHIVE_TYPES?.split(',') || []),
    ...(process.env.ALLOWED_CODE_TYPES?.split(',') || []),
    ...(process.env.ALLOWED_AUDIO_TYPES?.split(',') || []),
    ...(process.env.ALLOWED_VIDEO_TYPES?.split(',') || [])
  ];

  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`不支持的文件类型: ${ext}`));
  }
}

// Multer配置
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 524288000, // 500MB
    files: parseInt(process.env.MAX_FILE_COUNT) || 10
  }
});

// 单文件上传
const uploadSingle = upload.single('file');

// 多文件上传
const uploadMultiple = upload.array('files', 10);

/**
 * 包装上传中间件以处理错误
 */
function uploadMiddleware(req, res, next) {
  uploadSingle(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: '文件上传失败',
        error: err.message
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    next();
  });
}

/**
 * 包装多文件上传中间件
 */
function uploadMultipleMiddleware(req, res, next) {
  uploadMultiple(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: '文件上传失败',
        error: err.message
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    next();
  });
}

/**
 * 获取文件类型分类
 */
function getFileCategory(filename) {
  const ext = path.extname(filename).toLowerCase();

  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.ico'];
  const documentExts = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.md', '.xls', '.xlsx', '.rtf', '.csv'];
  const archiveExts = ['.zip', '.rar', '.7z', '.tar', '.gz'];
  const codeExts = ['.c', '.cpp', '.java', '.py', '.js', '.html', '.css', '.json', '.xml'];
  const audioExts = ['.m4a', '.amr', '.mp3', '.wav', '.aac', '.ogg'];
  const videoExts = ['.mp4', '.mov', '.avi', '.mkv', '.flv', '.wmv'];

  if (imageExts.includes(ext)) return 'image';
  if (documentExts.includes(ext)) return 'document';
  if (archiveExts.includes(ext)) return 'archive';
  if (codeExts.includes(ext)) return 'code';
  if (audioExts.includes(ext)) return 'audio';
  if (videoExts.includes(ext)) return 'video';
  return 'other';
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

module.exports = {
  upload,
  uploadMiddleware,
  uploadMultipleMiddleware,
  getFileCategory,
  formatFileSize
};
