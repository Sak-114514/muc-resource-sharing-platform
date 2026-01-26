# 后端 Dockerfile
# 使用官方 Node.js 镜像作为基础镜像
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制源代码
COPY . .

# 创建上传目录
RUN mkdir -p uploads/documents uploads/images uploads/thumbnails uploads/audio uploads/video

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "src/server.js"]
