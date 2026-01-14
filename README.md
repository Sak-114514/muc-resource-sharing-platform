# 大学校内资源共享平台

## 项目简介
面向校园网的资源共享平台，支持按学院、专业、通识课进行资料检索和分享。

## 功能特性
- ✅ 无需登录浏览资源
- 🔒 登录后可上传/下载资源
- 📚 支持通识必修课、各学院专业分类
- 🖼️ 支持图片和文档上传
- 🔍 强大的搜索功能（Elasticsearch）
- 📊 资源统计和排行

## 技术栈

### 后端
- Node.js + Express
- MongoDB + Mongoose ODM
- Redis（缓存）
- Elasticsearch（全文搜索）
- Multer（文件上传）

### 前端
- React 18
- React Router v6
- Ant Design
- Axios
- Redux Toolkit（可选）

### 部署
- Nginx
- Docker（可选）
- 局域网部署

## 快速开始

### 前置要求
- Node.js >= 16
- MongoDB >= 5.0
- Redis >= 6.0（可选）
- Elasticsearch >= 7.x（可选）

### 安装依赖

```bash
# 后端
cd backend
npm install

# 前端
cd frontend
npm install
```

### 配置环境变量

复制并编辑配置文件：
```bash
# 后端配置
cd backend
cp .env.example .env
# 编辑 .env 文件

# 前端配置
cd frontend
cp .env.example .env
# 编辑 .env 文件
```

### 初始化数据库

```bash
cd backend
npm run init-db
```

### 启动开发服务器

```bash
# 后端（端口 3000）
cd backend
npm run dev

# 前端（端口 5173）
cd frontend
npm run dev
```

访问: http://localhost:5173

## 项目结构

```
learning-platform/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   │   └── academic-data.json  # 学院专业课程配置
│   │   ├── models/         # 数据模型
│   │   ├── controllers/    # 控制器
│   │   ├── routes/         # 路由
│   │   ├── services/       # 业务逻辑
│   │   ├── middleware/     # 中间件
│   │   └── utils/          # 工具函数
│   ├── uploads/            # 文件存储
│   └── package.json
│
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── pages/          # 页面
│   │   ├── services/       # API服务
│   │   ├── hooks/          # 自定义hooks
│   │   └── utils/          # 工具函数
│   └── package.json
│
├── data/                   # 初始化数据
│   └── academics.sql       # 学院专业课程SQL
│
├── docker-compose.yml      # Docker编排
├── .gitignore
└── README.md
```

## 添加学院/专业/课程

编辑 `backend/src/config/academic-data.json` 文件：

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
      "majors": [
        {
          "code": "CSSE",
          "name": "计算机科学与技术"
        },
        {
          "code": "SE",
          "name": "软件工程"
        }
      ]
    }
  ]
}
```

然后运行：
```bash
cd backend
npm run sync-academics  # 同步配置到数据库
```

## 环境变量说明

### 后端 (.env)
```env
NODE_ENV=development
PORT=3000

# MongoDB数据库
MONGODB_URI=mongodb://localhost:27017/learning_platform
DB_NAME=learning_platform

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# 文件上传
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=524288000

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Elasticsearch
ES_URL=http://localhost:9200
```

### 前端 (.env)
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_UPLOAD_URL=http://localhost:3000/uploads
```

## 部署指南

### 生产环境配置
1. 修改 `.env` 配置
2. 构建前端：`cd frontend && npm run build`
3. 配置 Nginx 反向代理
4. 使用 PM2 启动后端：`pm2 start ecosystem.config.js`

### Docker部署
```bash
docker-compose up -d
```

## API文档

详见 `/docs/api.md`

## 许可证
MIT
