const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

/**
 * 生成缩略图
 */
async function generateThumbnail(imagePath, outputPath, width = 300, height = 300) {
  try {
    await sharp(imagePath)
      .resize(width, height, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 85 })
      .toFile(outputPath);

    return outputPath;
  } catch (error) {
    console.error('生成缩略图失败:', error);
    return null;
  }
}

/**
 * 压缩图片
 */
async function compressImage(imagePath, quality = 85) {
  try {
    const ext = path.extname(imagePath).toLowerCase();
    let outputPath = imagePath;

    // 如果启用WebP转换
    if (process.env.ENABLE_WEBP === 'true' && ext !== '.webp') {
      outputPath = imagePath.replace(ext, '.webp');
      await sharp(imagePath)
        .webp({ quality })
        .toFile(outputPath);

      // 删除原文件
      fs.unlinkSync(imagePath);
    }

    return outputPath;
  } catch (error) {
    console.error('压缩图片失败:', error);
    return imagePath;
  }
}

/**
 * 获取图片信息
 */
async function getImageInfo(imagePath) {
  try {
    const metadata = await sharp(imagePath).metadata();
    return {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      size: metadata.size
    };
  } catch (error) {
    console.error('获取图片信息失败:', error);
    return null;
  }
}

/**
 * 处理上传的图片
 */
async function processUploadedImage(imagePath) {
  try {
    // 获取图片信息
    const info = await getImageInfo(imagePath);
    if (!info) {
      throw new Error('无法读取图片信息');
    }

    // 生成缩略图路径
    const thumbnailDir = path.join(process.env.UPLOAD_DIR || './uploads', 'thumbnails');
    if (!fs.existsSync(thumbnailDir)) {
      fs.mkdirSync(thumbnailDir, { recursive: true });
    }

    const basename = path.basename(imagePath, path.extname(imagePath));
    const thumbnailPath = path.join(thumbnailDir, `${basename}_thumb.jpg`);

    // 生成缩略图
    await generateThumbnail(
      imagePath,
      thumbnailPath,
      parseInt(process.env.THUMBNAIL_WIDTH) || 300,
      parseInt(process.env.THUMBNAIL_HEIGHT) || 300
    );

    // 压缩原图片（如果启用）
    const compressedPath = await compressImage(imagePath);

    return {
      originalPath: compressedPath,
      thumbnailPath: path.relative(process.env.UPLOAD_DIR || './uploads', thumbnailPath),
      width: info.width,
      height: info.height
    };
  } catch (error) {
    console.error('处理图片失败:', error);
    return null;
  }
}

module.exports = {
  generateThumbnail,
  compressImage,
  getImageInfo,
  processUploadedImage
};
