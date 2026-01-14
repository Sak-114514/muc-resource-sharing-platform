const path = require('path');
const fs = require('fs');
const { Resource, DownloadRecord, User } = require('../models');
const { deleteCachedPattern } = require('../config/redis');

/**
 * 下载资源
 */
async function downloadResource(req, res, next) {
  try {
    const { id } = req.params;

    const resource = await Resource.findById(id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: '资源不存在'
      });
    }

    // 检查资源状态
    if (!resource.is_public || resource.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: '该资源暂不可用'
      });
    }

    // 检查文件是否存在（处理相对路径和绝对路径）
    let filePath = resource.file_path;
    if (!path.isAbsolute(filePath)) {
      filePath = path.join(process.cwd(), filePath);
    }

    if (!fs.existsSync(filePath)) {
      console.error('文件不存在:', filePath);
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      });
    }

    // 记录下载（去重）
    const existing = await DownloadRecord.findOne({
      resource: id,
      user: req.user._id
    });

    if (!existing) {
      // 记录下载
      await DownloadRecord.create({
        resource: id,
        user: req.user._id
      });

      // 增加资源下载计数
      await Resource.findByIdAndUpdate(id, { $inc: { download_count: 1 } });

      // 增加用户下载计数
      await User.findByIdAndUpdate(req.user._id, { $inc: { download_count: 1 } });

      // 清除缓存
      await deleteCachedPattern(`resource:${id}`);
    }

    // 设置响应头
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(resource.file_name)}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', resource.file_size);

    // 创建文件流并发送
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on('error', (error) => {
      console.error('文件读取错误:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: '文件读取失败'
        });
      }
    });

  } catch (error) {
    next(error);
  }
}

/**
 * 预览图片（不需要下载计数）
 */
async function previewImage(req, res, next) {
  try {
    const { id } = req.params;

    const resource = await Resource.findById(id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: '资源不存在'
      });
    }

    // 检查是否为图片
    const imageTypes = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    if (!imageTypes.includes(resource.file_type?.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: '该文件不是图片'
      });
    }

    // 检查文件是否存在（处理相对路径和绝对路径）
    let filePath = resource.file_path;
    if (!path.isAbsolute(filePath)) {
      filePath = path.join(process.cwd(), filePath);
    }

    if (!fs.existsSync(filePath)) {
      console.error('文件不存在:', filePath);
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      });
    }

    // 增加浏览次数
    await Resource.findByIdAndUpdate(id, { $inc: { view_count: 1 } });

    // 设置响应头（内联显示）
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Content-Type', `image/${resource.file_type}`);

    // 创建文件流并发送
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on('error', (error) => {
      console.error('文件读取错误:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: '文件读取失败'
        });
      }
    });

  } catch (error) {
    next(error);
  }
}

/**
 * 获取用户下载历史
 */
async function getDownloadHistory(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [downloads, total] = await Promise.all([
      DownloadRecord.find({ user: req.user._id })
        .populate({
          path: 'resource',
          populate: [
            { path: 'uploader', select: 'id username' }
          ]
        })
        .sort({ created_at: -1 })
        .limit(parseInt(limit))
        .skip(offset)
        .lean(),
      DownloadRecord.countDocuments({ user: req.user._id })
    ]);

    const formattedDownloads = downloads.map(d => ({
      id: d._id,
      resource: d.resource,
      download_time: d.created_at
    }));

    res.json({
      success: true,
      data: {
        downloads: formattedDownloads,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  downloadResource,
  previewImage,
  getDownloadHistory
};
