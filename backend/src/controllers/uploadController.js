const path = require('path');
const { Resource, User, Category } = require('../models');
const { processUploadedImage } = require('../utils/image');
const { getFileCategory, formatFileSize } = require('../utils/upload');
const { indexResource } = require('../config/elasticsearch');
const { deleteCachedPattern } = require('../config/redis');

/**
 * 上传单个资源
 */
async function uploadResource(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的文件'
      });
    }

    const {
      title,
      description,
      college_id,
      major_id,
      general_course_id,
      category_id
    } = req.body;

    // 验证必填字段
    if (!title || !category_id) {
      return res.status(400).json({
        success: false,
        message: '标题和分类为必填项'
      });
    }

    // 验证分类是否有效
    const category = await Category.findById(category_id);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: '指定的分类不存在'
      });
    }

    // 验证至少指定一个分类（学院、专业或通识课）
    if (!college_id && !major_id && !general_course_id) {
      return res.status(400).json({
        success: false,
        message: '必须指定学院、专业或通识课'
      });
    }

    // 处理文件
    const file = req.file;
    const fileCategory = getFileCategory(file.filename);
    const relativePath = path.relative(process.env.UPLOAD_DIR || './uploads', file.path);

    let thumbnailPath = null;
    let width = null;
    let height = null;

    // 如果是图片，生成缩略图
    let processedFilePath = file.path; // 默认使用原始路径
    if (fileCategory === 'image') {
      const imageInfo = await processUploadedImage(file.path);
      if (imageInfo) {
        thumbnailPath = imageInfo.thumbnailPath;
        width = imageInfo.width;
        height = imageInfo.height;
        // 使用处理后的文件路径（可能是转换后的 WebP）
        processedFilePath = imageInfo.originalPath;
      }
    }

    // 创建资源记录
    const resource = await Resource.create({
      title,
      description,
      uploader: req.user._id,
      college: college_id || null,
      major: major_id || null,
      general_course: general_course_id || null,
      category: category_id,
      file_name: file.originalname,
      file_size: file.size,
      file_type: path.extname(file.originalname).substring(1),
      file_path: processedFilePath,
      file_url: `/uploads/${path.relative(process.env.UPLOAD_DIR || './uploads', processedFilePath)}`,
      thumbnail_path: thumbnailPath,
      width,
      height,
      is_public: true,
      status: 'approved'
    });

    // 更新用户上传计数
    await User.findByIdAndUpdate(req.user._id, { $inc: { upload_count: 1 } });

    // 索引到Elasticsearch
    await indexResource(resource);

    // 清除相关缓存
    await deleteCachedPattern('resources:*');

    res.status(201).json({
      success: true,
      message: '上传成功',
      data: {
        resource: {
          id: resource._id,
          title: resource.title,
          file_name: resource.file_name,
          file_size: formatFileSize(resource.file_size),
          file_url: resource.file_url,
          thumbnail_url: thumbnailPath ? `/uploads/${thumbnailPath}` : null
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 批量上传资源
 */
async function uploadMultipleResources(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的文件'
      });
    }

    const {
      title,
      description,
      college_id,
      major_id,
      general_course_id,
      category_id
    } = req.body;

    // 验证必填字段
    if (!category_id) {
      return res.status(400).json({
        success: false,
        message: '分类为必填项'
      });
    }

    // 验证至少指定一个分类（学院、专业或通识课）
    if (!college_id && !major_id && !general_course_id) {
      return res.status(400).json({
        success: false,
        message: '必须指定学院、专业或通识课'
      });
    }

    const uploadedResources = [];
    const errors = [];

    for (const file of req.files) {
      try {
        const fileTitle = title || file.originalname;
        const fileCategory = getFileCategory(file.filename);
        const relativePath = path.relative(process.env.UPLOAD_DIR || './uploads', file.path);

        let thumbnailPath = null;
        let width = null;
        let height = null;

        // 如果是图片，生成缩略图
        let processedFilePath = file.path; // 默认使用原始路径
        if (fileCategory === 'image') {
          const imageInfo = await processUploadedImage(file.path);
          if (imageInfo) {
            thumbnailPath = imageInfo.thumbnailPath;
            width = imageInfo.width;
            height = imageInfo.height;
            // 使用处理后的文件路径（可能是转换后的 WebP）
            processedFilePath = imageInfo.originalPath;
          }
        }

        // 创建资源记录
        const resource = await Resource.create({
          title: fileTitle,
          description,
          uploader: req.user._id,
          college: college_id || null,
          major: major_id || null,
          general_course: general_course_id || null,
          category: category_id,
          file_name: file.originalname,
          file_size: file.size,
          file_type: path.extname(file.originalname).substring(1),
          file_path: processedFilePath,
          file_url: `/uploads/${path.relative(process.env.UPLOAD_DIR || './uploads', processedFilePath)}`,
          thumbnail_path: thumbnailPath,
          width,
          height,
          is_public: true,
          status: 'approved'
        });

        // 索引到Elasticsearch
        await indexResource(resource);

        uploadedResources.push({
          id: resource._id,
          title: resource.title,
          file_name: resource.file_name,
          file_size: formatFileSize(resource.file_size),
          file_url: resource.file_url,
          thumbnail_url: thumbnailPath ? `/uploads/${thumbnailPath}` : null
        });
      } catch (error) {
        errors.push({
          file: file.originalname,
          error: error.message
        });
      }
    }

    // 更新用户上传计数
    await User.findByIdAndUpdate(req.user._id, { $inc: { upload_count: uploadedResources.length } });

    // 清除相关缓存
    await deleteCachedPattern('resources:*');

    res.status(201).json({
      success: true,
      message: `成功上传 ${uploadedResources.length} 个文件`,
      data: {
        uploaded: uploadedResources,
        errors: errors.length > 0 ? errors : undefined
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  uploadResource,
  uploadMultipleResources
};
