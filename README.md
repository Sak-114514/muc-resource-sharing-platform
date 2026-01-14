# MUC学生资源共享数据库平台

<div align="center">

**全栈Web应用 · 校内资源共享 · 学术资料管理**

[![React](https://img.shields.io/badge/React-18.2-blue)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-green)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

## 📖 项目简介

MUC学生资源共享数据库平台是一个面向高校的资源共享系统，支持按学院、专业、通识课程进行资料检索和分享。平台提供完整的用户认证、资源管理、搜索推荐等功能，并针对移动端进行了深度优化。

### ✨ 核心特性

- 🔐 **用户认证系统**：注册、登录、JWT认证、账号注销
- 📚 **资源管理**：上传、下载、浏览、收藏、统计
- 🏛️ **学术分类**：学院、专业、通识课程、资源分类
- 🔍 **智能搜索**：基于Elasticsearch的全文搜索
- 📱 **移动端优化**：响应式设计，支持微信文件选择
- ⚠️ **合规管理**：平台使用须知、上传建议、内容规范
- 🖼️ **图片处理**：自动缩略图生成、WebP转换
- 📊 **数据统计**：下载排行、浏览统计、收藏数展示

---

## 🏗️ 技术架构

### 系统架构图

```
┌─────────────────────────────────────────────────────────┐
│                       用户层                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  PC端    │  │ 移动端   │  │ 平板端   │             │
│  │ 浏览器    │  │ 浏览器    │  │ 浏览器    │             │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘             │
└───────┼────────────┼────────────┼──────────────────────┘
        │            │            │
        └────────────┴────────────┘
                     │
        ┌────────────▼────────────┐
        │   Nginx (反向代理)        │
        └────────────┬────────────┘
                     │
        ┌────────────▼───────────────────────────┐
        │          前端 (React + Vite)           │
        │  ┌─────────────────────────────────┐   │
        │  │  React 18.2                      │   │
        │  │  Ant Design 5.12                 │   │
        │  │  React Router 6.20               │   │
        │  │  Zustand (状态管理)              │   │
        │  └─────────────────────────────────┘   │
        └────────────┬───────────────────────────┘
                     │ HTTP/REST API
        ┌────────────▼───────────────────────────┐
        │       后端 (Node.js + Express)         │
        │  ┌─────────────────────────────────┐   │
        │  │ Express.js 4.18                  │   │
        │  │ JWT 认证                         │   │
        │  │ Multer 文件上传                  │   │
        │  │ Sharp 图片处理                   │   │
        │  └─────────────────────────────────┘   │
        └───┬───────────┬───────────┬───────────┘
            │           │           │
    ┌───────▼──┐  ┌───▼────┐  ┌──▼────────┐
    │ MongoDB  │  │ Redis  │  │Elasticsearch│
    │ (主数据库)│  │ (缓存) │  │ (搜索引擎) │
    └──────────┘  └────────┘  └─────────────┘
```

### 技术栈详情

#### 🎨 前端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **React** | 18.2 | UI框架 |
| **Vite** | 5.0 | 构建工具 |
| **Ant Design** | 5.12 | UI组件库 |
| **React Router** | 6.20 | 路由管理 |
| **Zustand** | 4.4 | 状态管理 |
| **Axios** | 1.6 | HTTP客户端 |
| **Day.js** | 1.11 | 日期处理 |

#### 🚀 后端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **Node.js** | 18.x | 运行环境 |
| **Express.js** | 4.18 | Web框架 |
| **MongoDB** | 7.0 | 主数据库 |
| **Mongoose** | 8.0 | ODM |
| **Redis** | 7.x | 缓存/会话 |
| **Elasticsearch** | 7.x | 全文搜索 |
| **JWT** | - | 身份认证 |
| **Multer** | - | 文件上传 |
| **Sharp** | - | 图片处理 |
| **bcryptjs** | - | 密码加密 |

#### 🔧 开发工具

- **nodemon**：后端热重载
- **ESLint**：代码检查
- **Git**：版本控制
- **Docker**：容器化部署（可选）

---

## 📁 项目结构

```
muc-resource-sharing-platform/
├── backend/                          # 后端服务
│   ├── src/
│   │   ├── config/                   # 配置文件
│   │   │   ├── academic-data.json    # 学院专业课程数据
│   │   │   ├── database.js           # MongoDB配置
│   │   │   ├── redis.js              # Redis配置
│   │   │   └── elasticsearch.js       # Elasticsearch配置
│   │   ├── models/                   # Mongoose数据模型
│   │   │   ├── User.js               # 用户模型
│   │   │   ├── Resource.js           # 资源模型
│   │   │   ├── Category.js           # 分类模型
│   │   │   ├── College.js            # 学院模型
│   │   │   ├── Major.js              # 专业模型
│   │   │   ├── GeneralCourse.js      # 通识课程模型
│   │   │   ├── Favorite.js           # 收藏模型
│   │   │   └── DownloadRecord.js     # 下载记录模型
│   │   ├── controllers/              # 业务逻辑控制器
│   │   │   ├── authController.js     # 认证控制器
│   │   │   ├── resourceController.js # 资源控制器
│   │   │   ├── uploadController.js   # 上传控制器
│   │   │   ├── downloadController.js # 下载控制器
│   │   │   ├── searchController.js   # 搜索控制器
│   │   │   └── academicController.js # 学术数据控制器
│   │   ├── routes/                   # API路由
│   │   │   ├── auth.js               # 认证路由
│   │   │   ├── resources.js          # 资源路由
│   │   │   ├── upload.js             # 上传路由
│   │   │   ├── download.js           # 下载路由
│   │   │   ├── search.js             # 搜索路由
│   │   │   └── academic.js           # 学术路由
│   │   ├── middleware/               # 中间件
│   │   │   ├── auth.js               # JWT认证中间件
│   │   │   ├── errorHandler.js       # 错误处理中间件
│   │   │   └── notFound.js           # 404处理中间件
│   │   ├── utils/                    # 工具函数
│   │   │   ├── jwt.js                # JWT工具
│   │   │   ├── upload.js             # 文件上传工具
│   │   │   └── image.js              # 图片处理工具
│   │   ├── scripts/                  # 脚本
│   │   │   ├── initDatabase.js       # 数据库初始化
│   │   │   ├── syncAcademics.js      # 同步学术数据
│   │   │   └── fixImagePaths.js      # 图片路径修复
│   │   └── server.js                # 服务器入口
│   ├── uploads/                      # 文件存储目录
│   │   ├── documents/                # 文档文件
│   │   ├── images/                   # 图片文件
│   │   ├── thumbnails/               # 缩略图
│   │   ├── audio/                    # 音频文件
│   │   └── video/                    # 视频文件
│   ├── .env.example                  # 环境变量示例
│   └── package.json
│
├── frontend/                         # 前端应用
│   ├── src/
│   │   ├── components/               # React组件
│   │   │   ├── Header.jsx            # 头部导航
│   │   │   └── TermsModal.jsx        # 使用须知弹窗
│   │   ├── pages/                    # 页面组件
│   │   │   ├── HomePage.jsx          # 首页
│   │   │   ├── BrowsePage.jsx        # 浏览页
│   │   │   ├── SearchPage.jsx        # 搜索页
│   │   │   ├── ResourceDetailPage.jsx# 资源详情
│   │   │   ├── LoginPage.jsx         # 登录页
│   │   │   ├── RegisterPage.jsx      # 注册页
│   │   │   ├── UploadPage.jsx        # 上传页
│   │   │   └── ProfilePage.jsx       # 个人中心
│   │   ├── services/                 # API服务
│   │   │   └── api.js                # API封装
│   │   ├── store/                    # 状态管理
│   │   │   └── useAuthStore.js       # 认证状态
│   │   ├── App.jsx                   # 根组件
│   │   ├── main.jsx                  # 应用入口
│   │   └── index.css                 # 全局样式
│   ├── .env.example                  # 环境变量示例
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── docker-compose.yml                # Docker编排文件
├── .gitignore
└── README.md
```

---

## 🚀 快速开始

### 前置要求

确保您的开发环境已安装以下软件：

- **Node.js** >= 16.x
- **MongoDB** >= 5.0
- **Redis** >= 6.0（可选，用于缓存）
- **Elasticsearch** >= 7.x（可选，用于搜索）

### 1. 克隆项目

```bash
git clone https://github.com/Sak-114514/muc-resource-sharing-platform.git
cd muc-resource-sharing-platform
```

### 2. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 3. 配置环境变量

```bash
# 后端配置
cd backend
cp .env.example .env
# 编辑 .env 文件，配置数据库连接等

# 前端配置
cd ../frontend
cp .env.example .env
# 编辑 .env 文件，配置API地址
```

### 4. 初始化数据库

```bash
cd backend
npm run init-db
```

### 5. 启动开发服务器

**终端1 - 启动后端：**
```bash
cd backend
npm run dev
# 运行在 http://localhost:3000
```

**终端2 - 启动前端：**
```bash
cd frontend
npm run dev
# 运行在 http://localhost:5173
```

访问：http://localhost:5173

---

## 📝 核心功能说明

### 用户认证
- 注册时需选择学院
- JWT token认证机制
- 支持账号注销（软删除，保留资源）

### 资源上传
- 支持多文件批量上传
- 自动生成缩略图
- 图片自动转换为WebP格式
- 支持文档、图片、音频、视频等多种格式
- 移动端支持从微信聊天记录选择文件

### 资源下载
- 登录后可下载资源
- 记录下载历史
- 增加下载计数
- 自动处理文件路径（兼容Windows相对路径）

### 搜索功能
- 基于Elasticsearch的全文搜索
- 支持标题、描述、标签搜索
- 搜索结果高亮显示

### 数据管理
- 学院、专业、通识课程三级分类
- 资源分类管理
- 用户统计（上传数、下载数、收藏数）

---

## 🔧 环境变量配置

### 后端 (.env)

```env
# 环境配置
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
BASE_URL=http://10.71.2.28:3000

# MongoDB配置
MONGODB_URI=mongodb://localhost:27017/learning_platform
DB_NAME=learning_platform

# JWT配置
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# 文件上传配置
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=524288000  # 500MB
MAX_FILE_COUNT=10

# 支持的文件类型
ALLOWED_DOCUMENT_TYPES=.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.xls,.xlsx,.rtf,.csv
ALLOWED_IMAGE_TYPES=.jpg,.jpeg,.png,.gif,.bmp,.webp,.svg,.ico
ALLOWED_ARCHIVE_TYPES=.zip,.rar,.7z,.tar,.gz
ALLOWED_CODE_TYPES=.c,.cpp,.java,.py,.js,.html,.css,.json,.xml
ALLOWED_AUDIO_TYPES=.m4a,.amr,.mp3,.wav,.aac,.ogg
ALLOWED_VIDEO_TYPES=.mp4,.mov,.avi,.mkv,.flv,.wmv

# 图片处理配置
IMAGE_QUALITY=85
THUMBNAIL_WIDTH=300
THUMBNAIL_HEIGHT=300
ENABLE_WEBP=true

# Redis配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Elasticsearch配置
ES_URL=http://localhost:9200
ES_USERNAME=
ES_PASSWORD=

# CORS配置
CORS_ORIGIN=http://10.71.2.28:5174
CORS_CREDENTIALS=true

# 安全配置
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 前端 (.env)

```env
VITE_API_BASE_URL=http://10.71.2.28:3000/api
```

---

## 📦 部署指南

### Docker部署（推荐）

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 手动部署

**1. 构建前端**
```bash
cd frontend
npm run build
# 生成 dist/ 目录
```

**2. 配置Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 文件上传代理
    location /uploads {
        proxy_pass http://localhost:3000;
    }
}
```

**3. 使用PM2启动后端**
```bash
cd backend
pm2 start src/server.js --name "muc-platform"
pm2 save
pm2 startup
```

---

## 🛡️ 安全特性

- ✅ JWT身份认证
- ✅ 密码bcrypt加密（10轮）
- ✅ CORS跨域保护
- ✅ 文件类型验证
- ✅ 文件大小限制
- ✅ SQL注入防护（使用Mongoose ODM）
- ✅ XSS防护（React自动转义）
- ✅ Rate Limiting（速率限制）
- ✅ 平台使用须知和内容审核
- ✅ 账号注销功能（符合GDPR）

---

## 📊 数据模型

### User（用户）
- 用户名、密码哈希
- 所属学院、专业
- 角色权限（学生/管理员）
- 统计数据（上传数、下载数）
- 软删除支持

### Resource（资源）
- 标题、描述、文件信息
- 分类关联（学院、专业、课程、分类）
- 上传者（支持软删除）
- 统计数据（下载量、浏览量）
- 图片信息（尺寸、缩略图）

### Favorite（收藏）
- 用户-资源多对多关系

### DownloadRecord（下载记录）
- 用户-资源下载历史

---

## 🔄 同步学术数据

编辑 `backend/src/config/academic-data.json` 文件，添加学院、专业、课程信息：

```json
{
  "generalCourses": [
    {
      "code": "MATH101",
      "name": "高等数学",
      "description": "必修基础课程"
    }
  ],
  "colleges": [
    {
      "code": "CS",
      "name": "信息学院",
      "is_general": false,
      "majors": [
        {
          "code": "CSSE",
          "name": "计算机科学与技术",
          "description": "计算机科学与技术专业"
        }
      ]
    }
  ],
  "categories": [
    {
      "name": "课件"
    },
    {
      "name": "习题"
    }
  ]
}
```

然后运行同步命令：
```bash
cd backend
npm run sync-academics
```

---

## 🐛 常见问题

### 1. 图片在手机上打不开
**原因**：相对路径问题
**解决**：已在代码中使用完整API URL修复

### 2. 图片下载失败
**原因**：WebP转换后路径未更新
**解决**：运行修复脚本 `node backend/src/scripts/fixImagePaths.js`

### 3. Redis连接失败
**影响**：缓存功能禁用，不影响主要功能
**可选**：安装Redis或移除Redis依赖

### 4. Elasticsearch连接失败
**影响**：使用数据库搜索代替
**可选**：安装Elasticsearch或移除搜索功能

---

## 📝 开发规范

### 代码风格
- 使用ESLint进行代码检查
- 遵循Airbnb JavaScript风格指南
- 组件使用函数式React Hooks

### 提交规范
```bash
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具链相关
```

---

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

---

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

---

## 👨‍💻 作者

- 开发：MUC开发团队
- 技术支持：Claude Code

---

## 📮 联系方式

如有问题或建议，请提交 [Issue](https://github.com/Sak-114514/muc-resource-sharing-platform/issues)

---

<div align="center">

**如果觉得这个项目对您有帮助，请给一个⭐️**

Made with ❤️ by MUC Team

</div>
