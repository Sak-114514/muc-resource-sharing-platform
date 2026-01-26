# 🚀 阿里云部署超详细教程

> 写给小学生的部署教程，一步一步来，不要着急！

---

## 📋 开始之前你需要准备

| 项目 | 说明 | 获取方式 |
|------|------|----------|
| **阿里云服务器** | 学生试用服务器 | 阿里云官网申请 |
| **服务器密码** | root用户的密码 | 购买时设置，忘记了去控制台重置 |
| **服务器公网IP** | 类似 47.123.45.67 | 阿里云控制台查看 |

---

## 第一步：连接到你的服务器

### 🪟 Windows 系统

1. 打开 **PowerShell**（按 Win 键，输入 "PowerShell"）

2. 输入以下命令（把 IP 换成你的）：
```bash
ssh root@你的服务器IP
```

3. 第一次连接会提示：
```
Are you sure you want to continue connecting?
```
输入 `yes` 然后回车

4. 输入密码（**注意：输入时屏幕不会显示任何字符，这是正常的！**）
输入完后按回车

连接成功后，你会看到类似这样的提示：
```bash
Welcome to Ubuntu 22.04.4 LTS
root@iZxxxxxx:~#
```

---

## 第二步：安装 Docker

连接成功后，**依次复制粘贴**以下命令：

### 1. 更新软件包
```bash
sudo apt update
```
（等待执行完成，出现类似 `Reading package lists... Done` 的提示）

### 2. 安装 Docker
```bash
curl -fsSL https://get.docker.com | sh
```
（这个命令会下载并安装 Docker，需要等待 1-3 分钟）

### 3. 启动 Docker
```bash
sudo systemctl start docker
sudo systemctl enable docker
```

### 4. 安装 Docker Compose
```bash
sudo apt install docker-compose-plugin -y
```

### 5. 验证安装成功
```bash
docker --version
```
应该显示：`Docker version 24.x.x` 或类似

```bash
docker compose version
```
应该显示：`Docker Compose version v2.x.x`

---

## 第三步：上传代码到服务器

### 方法一：使用 Git（推荐，如果你的代码在 GitHub）

```bash
# 安装 git
sudo apt install git -y

# 克隆你的代码（换成你的仓库地址）
git clone https://github.com/你的用户名/你的仓库名.git
cd MUC\ learningplatform  # 进入项目目录
```

### 方法二：手动上传（如果代码在本地）

1. 在本地电脑，把代码打包成 **zip 文件**
2. 使用 **FileZilla** 或 **WinSCP** 连接服务器
3. 上传 zip 文件到服务器的 `/root` 目录
4. 解压：
```bash
apt install unzip -y
unzip 你的文件名.zip
cd MUC\ learningplatform
```

---

## 第四步：配置环境变量

### 1. 配置后端环境

```bash
cd backend
cp .env.example .env
nano .env
```

**nano 编辑器使用方法**：
- 方向键移动光标
- 修改需要改的内容
- 改完后按 `Ctrl + O` 保存（按回车确认）
- 按 `Ctrl + X` 退出

**需要修改的关键配置**：

```env
# 改成你的服务器IP
BASE_URL=http://你的服务器IP:3000

# 改成以下内容（Docker内部通信）
MONGODB_URI=mongodb://mongodb:27017/learning_platform
REDIS_HOST=redis
ES_URL=http://elasticsearch:9200

# JWT密钥（改成随机字符串，不要泄露！）
JWT_SECRET=随便写一串很长的随机字符
```

### 2. 配置前端环境

```bash
cd ../frontend
cp .env.example .env
nano .env
```

修改：
```env
VITE_API_BASE_URL=http://你的服务器IP:3000/api
VITE_UPLOAD_URL=http://你的服务器IP:3000/uploads
```

---

## 第五步：构建并启动服务

回到项目根目录：
```bash
cd ..
```

### 一键启动所有服务：
```bash
docker compose up -d
```

**解释**：
- `up` = 启动服务
- `-d` = 后台运行（不会占用你的命令行）

**等待时间**：第一次需要构建镜像，大概需要 **5-10 分钟**

### 查看运行状态：
```bash
docker compose ps
```

正常情况下应该看到 5 个服务都是 `Up` 状态：
```
NAME                    STATUS
learning-mongodb        Up
learning-redis          Up
learning-elasticsearch  Up
learning-backend        Up
learning-nginx          Up
```

### 查看日志（如果有问题）：
```bash
docker compose logs -f
```
按 `Ctrl + C` 停止查看日志

---

## 第六步：初始化数据库

```bash
# 进入后端容器
docker exec -it learning-backend sh

# 初始化数据库
node src/scripts/initDatabase.js

# 退出容器
exit
```

---

## 第七步：测试访问

打开浏览器，访问：
```
http://你的服务器IP
```

如果看到网站首页，恭喜你！🎉 部署成功了！

---

## 🔧 常用管理命令

### 查看服务状态
```bash
docker compose ps
```

### 查看日志
```bash
# 查看所有日志
docker compose logs

# 查看某个服务的日志
docker compose logs backend
docker compose logs nginx

# 实时查看日志
docker compose logs -f
```

### 重启服务
```bash
docker compose restart
```

### 停止服务
```bash
docker compose down
```

### 停止并删除所有数据（⚠️ 会清空数据库！）
```bash
docker compose down -v
```

### 更新代码后重新部署
```bash
cd ~/MUC\ learningplatform
git pull  # 如果用git
docker compose down
docker compose up -d --build
```

---

## ⚠️ 重要：开放防火墙端口

### 1. 阿里云安全组设置

1. 登录阿里云控制台
2. 找到你的服务器（ECS实例）
3. 点击 **安全组** → **配置规则**
4. 添加以下规则：

| 端口 | 协议 | 说明 |
|------|------|------|
| 22 | TCP | SSH（已开放） |
| 80 | TCP | HTTP访问 |
| 443 | TCP | HTTPS访问（如果以后用） |

### 2. 服务器内部防火墙（如果启用了 ufw）

```bash
# 检查防火墙状态
sudo ufw status

# 如果是 active，需要开放端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

---

## ❓ 遇到问题怎么办

### 问题1：连接不上服务器

**检查**：
- 服务器IP是不是输错了？
- 密码是不是输错了？
- 服务器有没有启动？（去阿里云控制台看）

### 问题2：docker compose 命令找不到

**解决**：
```bash
sudo apt install docker-compose-plugin -y
```

### 问题3：端口被占用

**检查**：
```bash
netstat -tulpn | grep :80
```

**解决**：停止占用端口的服务

### 问题4：服务启动失败

**查看日志找原因**：
```bash
docker compose logs backend
docker compose logs nginx
```

### 问题5：网页打不开

**检查清单**：
1. 服务是否启动？`docker compose ps`
2. 防火墙是否开放 80 端口？
3. 阿里云安全组是否配置？
4. IP地址是否正确？

---

## 📊 服务架构图（帮助你理解）

```
┌─────────────────────────────────────┐
│    用户浏览器（你的电脑/手机）         │
└──────────────┬──────────────────────┘
               │
               │ http://你的IP
               │
┌──────────────▼──────────────────────┐
│         Nginx (端口 80)              │
│     反向代理 + 静态文件服务           │
└──────────────┬──────────────────────┘
               │
       ┌───────┴───────┐
       │               │
┌──────▼──────┐  ┌────▼────────┐
│   前端页面    │  │   后端API    │
│  (React)     │  │  (Node.js)   │
│  静态文件     │  │   端口 3000   │
└─────────────┘  └──┬───┬───┬───┘
                     │   │   │
          ┌──────────┘   │   └──────────┐
          │              │              │
    ┌─────▼─────┐  ┌────▼────┐  ┌─────▼──────┐
    │  MongoDB  │  │  Redis  │  │Elasticsearch│
    │   数据库   │  │   缓存   │  │   搜索引擎  │
    └───────────┘  └─────────┘  └────────────┘
```

---

## 🎓 下一步可以做什么

### 1. 绑定域名（可选）

购买域名后，修改域名的 DNS 解析，指向你的服务器 IP。

### 2. 配置 HTTPS（可选，让网站更安全）

使用免费的 Let's Encrypt SSL 证书。

### 3. 定期备份数据

```bash
# 备份数据库
docker exec learning-mongodb mongodump --out /backup

# 备份上传文件
tar -czf uploads-backup.tar.gz backend/uploads/
```

---

## 📝 需要记住的关键信息

| 信息 | 说明 | 示例 |
|------|------|------|
| **服务器IP** | 你的服务器地址 | 47.123.45.67 |
| **SSH命令** | 连接服务器 | `ssh root@你的IP` |
| **项目目录** | 代码存放位置 | `~/MUC learningplatform/` |
| **启动命令** | 启动服务 | `docker compose up -d` |
| **停止命令** | 停止服务 | `docker compose down` |

---

## 💡 小贴士

1. **复制粘贴**：在 PowerShell 中，右键就是粘贴
2. **密码不显示**：输入密码时什么都不显示是正常的
3. **慢慢来**：第一次部署，每一步都要仔细检查
4. **不懂就查**：遇到错误，复制错误信息去百度/谷歌
5. **保存文档**：把你的IP、密码、重要命令记录下来

---

**祝部署顺利！有问题就再来问！** 🎉

---

*最后更新：2026-01-26*
