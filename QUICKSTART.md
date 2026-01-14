# 快速启动指南

## 项目概述

这是一个完整的大学校内资源共享平台，支持：
- 无需登录浏览资源
- 登录后上传/下载资源
- 按学院、专业、通识课分类
- 图片和文档上传
- 强大的搜索功能

## 技术栈

**后端：**
- Node.js + Express
- MySQL + Sequelize ORM
- Redis（缓存）
- Elasticsearch（搜索）

**前端：**
- React 18
- Ant Design
- React Router
- Zustand（状态管理）

## 安装步骤

### 1. 数据库准备

确保已安装：
- MySQL 8.0+
- Node.js 16+
- Redis 6.0+（可选）
- Elasticsearch 7.x+（可选）

### 2. 后端安装

```bash
cd backend
npm install
```

### 3. 配置后端环境变量

```bash
cd backend
cp .env.example .env
# 编辑 .env 文件，设置数据库连接等信息
```

**必须配置项：**
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=learning_platform
DB_USER=root
DB_PASSWORD=你的MySQL密码
JWT_SECRET=随机字符串，用于加密
```

### 4. 初始化数据库

```bash
cd backend
npm run init-db
```

这会：
- 创建所有数据表
- 插入通识课数据
- 插入示例学院和专业
- 插入资源分类

### 5. 启动后端服务

```bash
cd backend
npm run dev
```

后端将运行在 http://localhost:3000

### 6. 前端安装

```bash
cd frontend
npm install
```

### 7. 配置前端环境变量

```bash
cd frontend
cp .env.example .env
```

### 8. 启动前端服务

```bash
cd frontend
npm run dev
```

前端将运行在 http://localhost:5173

## 访问应用

打开浏览器访问：http://localhost:5173

默认没有用户，需要先注册：
1. 点击"注册"
2. 填写学号、用户名、密码
3. 选择学院和专业
4. 完成注册后登录

## 添加学院/专业/课程

### 方法1：编辑配置文件

编辑 `backend/src/config/academic-data.json`：

```json
{
  "generalCourses": [
    {
      "code": "MATH101",
      "name": "高等数学",
      "description": "必修基础课程",
      "credits": 4
    }
  ],
  "colleges": [
    {
      "code": "CS",
      "name": "信息学院",
      "description": "信息科学与技术学院",
      "majors": [
        {
          "code": "CS",
          "name": "计算机科学与技术",
          "description": "计算机科学与技术专业"
        }
      ]
    }
  ],
  "resourceCategories": [
    {
      "name": "课件",
      "description": "教学课件、PPT等"
    }
  ]
}
```

### 方法2：运行同步脚本

编辑完配置文件后，运行：

```bash
cd backend
npm run sync-academics
```

这会将配置文件中的数据同步到数据库。

## 项目结构

```
learning-platform/
├── backend/                 # 后端
│   ├── src/
│   │   ├── config/         # 配置文件（包含学院专业配置）
│   │   ├── models/         # 数据模型
│   │   ├── controllers/    # 控制器
│   │   ├── routes/         # 路由
│   │   ├── middleware/     # 中间件
│   │   ├── utils/          # 工具函数
│   │   └── scripts/        # 脚本（初始化、同步）
│   ├── uploads/            # 文件存储目录
│   └── package.json
│
├── frontend/               # 前端
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── pages/          # 页面
│   │   ├── services/       # API服务
│   │   ├── store/          # 状态管理
│   │   └── App.jsx
│   └── package.json
│
├── data/                   # SQL初始化脚本（可选）
├── docker-compose.yml      # Docker编排
└── README.md
```

## 核心API端点

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 资源
- `GET /api/resources` - 获取资源列表（无需登录）
- `GET /api/resources/:id` - 获取资源详情（无需登录）
- `POST /api/upload` - 上传资源（需要登录）
- `GET /api/download/:id` - 下载资源（需要登录）

### 搜索
- `GET /api/search?q=关键词` - 搜索资源

### 学术数据
- `GET /api/academic/overview` - 获取学院专业总览
- `GET /api/academic/colleges` - 获取所有学院
- `GET /api/academic/general-courses` - 获取通识课程

## 开发说明

### 后端开发

- 使用 `npm run dev` 启动开发服务器（支持热重载）
- 代码在 `src/` 目录
- 路由在 `src/routes/`
- 业务逻辑在 `src/controllers/`

### 前端开发

- 使用 `npm run dev` 启动开发服务器
- 代码在 `src/` 目录
- 页面在 `src/pages/`
- 组件在 `src/components/`
- API调用在 `src/services/api.js`

### 数据库模型关系

```
User (用户)
├── College (学院)
├── Major (专业)
└── GeneralCourse (通识课)

Resource (资源)
├── uploader: User
├── college: College
├── major: Major
├── generalCourse: GeneralCourse
└── category: Category

Favorite (收藏)
├── user: User
└── resource: Resource

DownloadRecord (下载记录)
├── user: User
└── resource: Resource
```

## 常见问题

### Q: 数据库连接失败？
A: 检查 `.env` 文件中的数据库配置是否正确，确保MySQL已启动。

### Q: 上传文件失败？
A: 检查 `uploads/` 目录是否有写入权限。

### Q: Redis连接失败？
A: Redis是可选的，不安装也可以运行，只是没有缓存功能。

### Q: Elasticsearch连接失败？
A: Elasticsearch是可选的，不安装也可以运行，会使用数据库搜索。

### Q: 如何添加新的学院专业？
A: 编辑 `backend/src/config/academic-data.json`，然后运行 `npm run sync-academics`。

## 生产部署

### 使用Docker（推荐）

```bash
docker-compose up -d
```

### 手动部署

1. 构建前端：`cd frontend && npm run build`
2. 使用PM2启动后端：`pm2 start ecosystem.config.js`
3. 配置Nginx反向代理

## 下一步

- [ ] 添加资源审核功能
- [ ] 添加评论和评分系统
- [ ] 添加用户个人主页
- [ ] 添加资源分享功能
- [ ] 添加邮件通知
- [ ] 优化移动端体验
