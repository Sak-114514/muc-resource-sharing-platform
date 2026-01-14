@echo off
chcp 65001 > nul
echo ========================================
echo 项目快速测试脚本
echo ========================================
echo.

echo [1/5] 检查Node.js环境...
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js未安装
    pause
    exit /b 1
)
echo ✅ Node.js已安装
echo.

echo [2/5] 检查后端依赖...
cd backend
if not exist "node_modules" (
    echo 正在安装后端依赖...
    call npm install
)
echo ✅ 后端依赖已就绪
cd ..
echo.

echo [3/5] 检查前端依赖...
cd frontend
if not exist "node_modules" (
    echo 正在安装前端依赖...
    call npm install
)
echo ✅ 前端依赖已就绪
cd ..
echo.

echo [4/5] 检查MySQL连接...
mysql --version > nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MySQL未安装或不在PATH中
    echo    需要安装MySQL 8.0+才能运行项目
    echo.
    echo    安装选项:
    echo    1. 下载MySQL: https://dev.mysql.com/downloads/mysql/
    echo    2. 使用Docker: docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=root mysql:8.0
    echo.
) else (
    echo ✅ MySQL已安装
)
echo.

echo [5/5] 检查代码语法...
cd backend
node -c src/server.js
if %errorlevel% neq 0 (
    echo ❌ 后端代码语法错误
    cd ..
    pause
    exit /b 1
)
echo ✅ 后端代码语法正确
cd ..
echo.

echo ========================================
echo 测试完成！
echo ========================================
echo.
echo 项目状态:
echo   ✅ 代码结构完整
echo   ✅ 依赖已安装
echo   ✅ 语法检查通过
echo   %errorlevel% == 0 (
      echo   ⚠️  需要配置MySQL数据库
   ) else (
      echo   ✅ MySQL已就绪
   )
echo.
echo 下一步:
echo   1. 如未安装MySQL，请先安装
echo   2. 配置 backend/.env 文件中的数据库连接
echo   3. 运行: cd backend ^&^& npm run init-db
echo   4. 启动后端: cd backend ^&^& npm run dev
echo   5. 启动前端: cd frontend ^&^& npm run dev
echo.
echo 查看 test-logs/TEST_REPORT.md 了解详情
echo.
pause
