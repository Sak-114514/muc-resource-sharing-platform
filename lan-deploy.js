const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// 获取本机局域网IP地址
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // 跳过内部IP和IPv6
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// 检查端口是否可用
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = require('net').createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port);
  });
}

// 查找可用端口
async function findAvailablePort(startPort, endPort) {
  for (let port = startPort; port <= endPort; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error('No available ports found');
}

// 更新 .env 文件
function updateEnvFile(filePath, updates) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [key, value] of Object.entries(updates)) {
    const regex = new RegExp(`^${key}=.*$`, 'm');
    if (regex.test(content)) {
      content = content.replace(regex, `${key}=${value}`);
    } else {
      content += `\n${key}=${value}`;
    }
  }
  fs.writeFileSync(filePath, content);
}

// 更新 vite.config.js
function updateViteConfig(filePath, proxyPort) {
  let content = fs.readFileSync(filePath, 'utf8');

  // 更新代理端口
  content = content.replace(
    /target:\s*['"]http:\/\/localhost:\d+['"]/g,
    `target: 'http://localhost:${proxyPort}'`
  );

  // 确保server配置中有host设置
  const serverConfigMatch = content.match(/server:\s*{([^}]*)}/);
  if (serverConfigMatch) {
    let serverConfig = serverConfigMatch[1];

    // 检查是否已有host设置
    if (serverConfig.includes('host:')) {
      // 更新现有的host设置
      content = content.replace(
        /host:\s*['"][\w.]+['"]/,
        "host: '0.0.0.0'"
      );
    } else {
      // 添加host设置到server配置中
      const newServerConfig = serverConfig.trim()
        ? `server: {\n    host: '0.0.0.0',\n    ${serverConfig.trim()}}`
        : "server: {\n    host: '0.0.0.0'\n  }";
      content = content.replace(
        /server:\s*{[^}]*}/,
        newServerConfig
      );
    }
  }

  fs.writeFileSync(filePath, content);
}

// 主函数
async function main() {
  console.log('=================================');
  console.log('局域网部署启动脚本');
  console.log('=================================\n');

  // 获取本机IP
  const localIP = getLocalIP();
  console.log(`✓ 本机局域网IP: ${localIP}\n`);

  // 查找可用端口
  console.log('正在查找可用端口...');
  const backendPort = await findAvailablePort(3000, 4000);
  const frontendPort = await findAvailablePort(5170, 5300);
  console.log(`✓ 后端端口: ${backendPort}`);
  console.log(`✓ 前端端口: ${frontendPort}\n`);

  // 更新后端 .env
  console.log('更新后端配置...');
  const backendEnvPath = path.join(__dirname, 'backend', '.env');
  updateEnvFile(backendEnvPath, {
    'PORT': backendPort,
    'BASE_URL': `http://${localIP}:${backendPort}`,
    'CORS_ORIGIN': `http://${localIP}:${frontendPort}`,
  });

  // 更新前端 .env
  console.log('更新前端配置...');
  const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
  if (!fs.existsSync(frontendEnvPath)) {
    fs.copyFileSync(path.join(__dirname, 'frontend', '.env.example'), frontendEnvPath);
  }
  updateEnvFile(frontendEnvPath, {
    'VITE_API_BASE_URL': `http://${localIP}:${backendPort}/api`,
    'VITE_UPLOAD_URL': `http://${localIP}:${backendPort}/uploads`,
  });

  // 更新 vite.config.js
  console.log('更新Vite配置...');
  const viteConfigPath = path.join(__dirname, 'frontend', 'vite.config.js');
  updateViteConfig(viteConfigPath, backendPort);

  console.log('\n=================================');
  console.log('启动服务器...');
  console.log('=================================\n');

  // 启动后端
  const backend = spawn('node', ['src/server.js'], {
    cwd: path.join(__dirname, 'backend'),
    shell: true,
    env: { ...process.env, PORT: backendPort }
  });

  backend.stdout.on('data', (data) => {
    console.log(`[后端] ${data}`);
  });

  backend.stderr.on('data', (data) => {
    console.error(`[后端错误] ${data}`);
  });

  // 等待后端启动
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 启动前端
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    shell: true
  });

  let actualFrontendPort = frontendPort;
  frontend.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(`[前端] ${output}`);

    // 提取实际端口号
    const portMatch = output.match(/Local:\s*http:\/\/localhost:(\d+)/);
    if (portMatch) {
      actualFrontendPort = portMatch[1];
    }
  });

  frontend.stderr.on('data', (data) => {
    console.error(`[前端错误] ${data}`);
  });

  // 等待前端启动
  await new Promise(resolve => setTimeout(resolve, 5000));

  console.log('\n=================================');
  console.log('服务器已启动！');
  console.log('=================================\n');
  console.log(`局域网访问地址:`);
  console.log(`  前端: http://${localIP}:${actualFrontendPort}`);
  console.log(`  后端: http://${localIP}:${backendPort}`);
  console.log(`\n本机访问地址:`);
  console.log(`  前端: http://localhost:${actualFrontendPort}`);
  console.log(`  后端: http://localhost:${backendPort}`);
  console.log('\n按 Ctrl+C 停止服务器\n');
  console.log('=================================\n');

  // 处理退出
  process.on('SIGINT', () => {
    console.log('\n正在停止服务器...');
    backend.kill();
    frontend.kill();
    process.exit(0);
  });
}

main().catch(console.error);
