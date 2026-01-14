/**
 * 修复图片文件路径脚本
 * 将数据库中的图片路径从原始格式转换为实际的 WebP 格式
 */

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const Resource = require('../models/Resource');

async function fixImagePaths() {
  try {
    console.log('连接到数据库...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learning_platform');
    console.log('✓ 数据库连接成功');

    // 查找所有图片资源
    console.log('\n查找图片资源...');
    const imageResources = await Resource.find({
      file_type: { $in: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] }
    }).lean();

    console.log(`找到 ${imageResources.length} 个图片资源`);

    let fixedCount = 0;
    let notFoundCount = 0;

    for (const resource of imageResources) {
      const originalPath = resource.file_path;
      const ext = path.extname(originalPath);
      const basename = path.basename(originalPath, ext);

      // 可能的 WebP 路径
      const webpPath = path.join(path.dirname(originalPath), basename + '.webp');

      // 检查 WebP 文件是否存在
      let finalPath = originalPath;
      let fileExists = false;

      // 先检查原始路径
      if (fs.existsSync(originalPath)) {
        fileExists = true;
        console.log(`✓ ${resource.file_name}: 原始文件存在`);
      }
      // 检查 WebP 文件
      else if (fs.existsSync(webpPath)) {
        finalPath = webpPath;
        fileExists = true;
        console.log(`✓ ${resource.file_name}: WebP 文件存在，更新路径`);

        // 更新数据库
        await Resource.findByIdAndUpdate(resource._id, {
          $set: {
            file_path: finalPath,
            file_url: `/uploads/${path.relative(process.env.UPLOAD_DIR || './uploads', finalPath)}`
          }
        });
        fixedCount++;
      }
      else {
        console.log(`✗ ${resource.file_name}: 文件不存在 (${originalPath})`);
        notFoundCount++;
      }
    }

    console.log('\n========== 修复完成 ==========');
    console.log(`总计: ${imageResources.length} 个图片资源`);
    console.log(`已修复: ${fixedCount} 个`);
    console.log(`文件丢失: ${notFoundCount} 个`);
    console.log(`无需修复: ${imageResources.length - fixedCount - notFoundCount} 个`);

    await mongoose.connection.close();
    console.log('\n✓ 脚本执行完成');
    process.exit(0);

  } catch (error) {
    console.error('✗ 错误:', error);
    process.exit(1);
  }
}

fixImagePaths();
