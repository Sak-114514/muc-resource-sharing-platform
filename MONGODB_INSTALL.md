# MongoDB安装指南

## Windows安装MongoDB

### 方法1: 使用Docker（最简单，推荐）

#### 步骤:
1. 安装Docker Desktop
   - 下载: https://www.docker.com/products/docker-desktop
   - 安装并启动Docker Desktop

2. 运行MongoDB容器
   ```bash
   docker run -d --name learning-mongodb -p 27017:27017 mongo:7.0
   ```

3. 验证安装
   ```bash
   docker ps
   ```
   应该看到learning-mongodb容器正在运行

4. 停止/启动容器
   ```bash
   # 停止
   docker stop learning-mongodb

   # 启动
   docker start learning-mongodb

   # 删除
   docker rm learning-mongodb
   ```

---

### 方法2: 安装MongoDB Community Server

#### 步骤:
1. 下载MongoDB
   - 访问: https://www.mongodb.com/try/download/community
   - 选择Windows版本
   - 下载MSI安装程序

2. 运行安装程序
   - 双击下载的MSI文件
   - 选择"Complete"完整安装
   - 勾选"Install MongoDB as a Service"
   - 勾选"Install MongoDB Compass"（可选，图形界面工具）
   - 点击Install安装

3. 验证安装
   ```bash
   mongod --version
   ```
   应显示MongoDB版本号

4. MongoDB服务管理
   - 服务会自动启动
   - 默认端口: 27017
   - 数据目录: C:\Program Files\MongoDB\Server\7.0\data

---

### 方法3: 使用MongoDB Atlas（云数据库，免费）

#### 步骤:
1. 注册账号
   - 访问: https://www.mongodb.com/cloud/atlas
   - 注册免费账号

2. 创建集群
   - 点击"Build a Database"
   - 选择"FREE"计划
   - 选择云服务商和地区（推荐AWS）
   - 集群名称: Cluster0
   - 点击"Create"

3. 配置访问
   - 创建数据库用户: 用户名/密码
   - IP白名单: 选择"Allow Access from Anywhere" (0.0.0.0/0)

4. 获取连接字符串
   - 点击"Connect"
   - 选择"Connect your application"
   - 复制连接字符串

5. 更新项目配置
   ```env
   # backend/.env
   MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/learning_platform
   ```

---

## 验证MongoDB连接

### 启动项目
```bash
cd backend
npm run init-db
```

**成功输出示例**:
```
开始初始化MongoDB数据库...
✓ MongoDB连接成功
清空现有数据...
✓ 通识课学院创建成功
✓ 创建 5 门通识课程
✓ 创建 4 个学院和 10 个专业
✓ 创建 9 个资源分类

MongoDB数据库初始化完成！
```

---

## 常见问题

### Q: Docker命令不存在？
**A**: 需要先安装Docker Desktop并启动

### Q: 端口27017被占用？
**A**:
```bash
# Windows查找占用进程
netstat -ano | findstr :27017

# 结束进程（PID）
taskkill /PID <进程ID> /F
```

### Q: MongoDB服务无法启动？
**A**: 检查数据目录权限和日志文件

### Q: 连接超时？
**A**:
- 确认MongoDB服务正在运行
- 检查防火墙设置
- 验证连接字符串正确

---

## MongoDB GUI工具（可选）

### MongoDB Compass（官方）
- 下载: https://www.mongodb.com/try/download/compass
- 免费图形界面工具
- 可视化管理数据库

### Studio 3T（第三方）
- 下载: https://studio3t.com/
- 功能更强大
- 免费版本可用

---

## 推荐方案

| 场景 | 推荐方案 | 原因 |
|------|----------|------|
| 开发测试 | Docker | 快速、简单、易清理 |
| 生产环境 | 本地安装 | 性能更好、更稳定 |
| 远程访问 | MongoDB Atlas | 无需本地维护、可扩展 |

---

## 下一步

安装MongoDB后:
1. 运行 `npm run init-db` 初始化数据库
2. 运行 `npm run dev` 启动后端
3. 访问 http://localhost:5173

---

## 相关文档

- MongoDB文档: https://docs.mongodb.com/
- Mongoose文档: https://mongoosejs.com/docs/
- 项目迁移报告: test-logs/MONGODB_REPORT.md
