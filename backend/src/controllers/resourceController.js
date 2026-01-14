const { Resource, User, College, Major, GeneralCourse, Category, Favorite } = require('../models');
const { getCached, setCached, deleteCachedPattern } = require('../config/redis');
const { searchResources } = require('../config/elasticsearch');

/**
 * 获取资源列表（分页，支持筛选）
 */
async function getResources(req, res, next) {
  try {
    const {
      page = 1,
      limit = 20,
      college_id,
      major_id,
      general_course_id,
      category_id,
      file_type,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    // 构建查询条件
    const query = {
      is_public: true,
      status: 'approved'
    };

    if (college_id) query.college = college_id;
    if (major_id) query.major = major_id;
    if (general_course_id) query.general_course = general_course_id;
    if (category_id) query.category = category_id;
    if (file_type) query.file_type = file_type;

    // 排序
    const sort = {};
    sort[sort_by] = sort_order === 'DESC' ? -1 : 1;

    // 分页
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // 查询资源
    const [resources, total] = await Promise.all([
      Resource.find(query)
        .populate({
          path: 'uploader',
          select: 'id username student_id',
          populate: { path: 'college', select: 'name' }
        })
        .populate('college', 'id name')
        .populate('major', 'id name')
        .populate('general_course', 'id name')
        .populate('category', 'id name')
        .sort(sort)
        .limit(parseInt(limit))
        .skip(offset)
        .lean(),
      Resource.countDocuments(query)
    ]);

    // 检查是否已收藏（如果用户已登录）
    let resourcesWithFavorite = resources;
    if (req.user) {
      const favoriteResourceIds = await Favorite.find({
        user: req.user._id,
        resource: { $in: resources.map(r => r._id) }
      }).distinct('resource');

      const favoriteIds = new Set(favoriteResourceIds.map(id => id.toString()));
      resourcesWithFavorite = resources.map(r => {
        // 处理已注销用户的显示
        const uploader = r.uploader ? {
          id: r.uploader._id || r.uploader.id,
          username: r.uploader.username
        } : null;

        return {
          ...r,
          _id: r._id.toString(), // 确保转换为字符串
          id: r._id.toString(), // 添加 id 字段
          uploader,
          is_favorited: favoriteIds.has(r._id.toString())
        };
      });
    } else {
      // 未登录用户也需要转换 id
      resourcesWithFavorite = resources.map(r => {
        // 处理已注销用户的显示
        const uploader = r.uploader ? {
          id: r.uploader._id || r.uploader.id,
          username: r.uploader.username
        } : null;

        return {
          ...r,
          _id: r._id.toString(),
          id: r._id.toString(),
          uploader
        };
      });
    }

    res.json({
      success: true,
      data: {
        resources: resourcesWithFavorite,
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

/**
 * 获取单个资源详情
 */
async function getResourceById(req, res, next) {
  try {
    const { id } = req.params;

    // 尝试从缓存获取
    const cacheKey = `resource:${id}`;
    let resource = await getCached(cacheKey);

    if (!resource) {
      const dbResource = await Resource.findById(id)
        .populate({
          path: 'uploader',
          select: 'id username student_id',
          populate: { path: 'college', select: 'name' }
        })
        .populate('college', 'id name')
        .populate('major', 'id name')
        .populate('general_course', 'id name')
        .populate('category', 'id name')
        .lean();

      if (!dbResource) {
        return res.status(404).json({
          success: false,
          message: '资源不存在'
        });
      }

      // 检查访问权限
      if (!dbResource.is_public || dbResource.status !== 'approved') {
        return res.status(403).json({
          success: false,
          message: '无权访问此资源'
        });
      }

      resource = dbResource;

      // 缓存资源（1小时）
      await setCached(cacheKey, resource, 3600);
    }

    // 检查是否已收藏（如果用户已登录）
    if (req.user) {
      const favorite = await Favorite.findOne({
        user: req.user._id,
        resource: id
      });
      resource.is_favorited = !!favorite;
    } else {
      resource.is_favorited = false;
    }

    // 处理已注销用户的显示
    if (resource.uploader) {
      resource.uploader = {
        id: resource.uploader._id || resource.uploader.id,
        username: resource.uploader.username
      };
    } else {
      resource.uploader = null;
    }

    // 增加浏览次数
    await Resource.findByIdAndUpdate(id, { $inc: { view_count: 1 } });

    res.json({
      success: true,
      data: { resource }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取热门资源
 */
async function getPopularResources(req, res, next) {
  try {
    const { limit = 10, days = 7 } = req.query;

    // 获取最近N天的热门资源
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const resources = await Resource.find({
      is_public: true,
      status: 'approved',
      created_at: { $gte: startDate }
    })
    .populate('uploader', 'id username')
    .populate('college', 'id name')
    .populate('major', 'id name')
    .populate('general_course', 'id name')
    .populate('category', 'id name')
    .sort({ download_count: -1, view_count: -1 })
    .limit(parseInt(limit))
    .lean();

    // 转换 _id 为 id，并处理已注销用户
    const resourcesWithId = resources.map(r => {
      const uploader = r.uploader ? {
        id: r.uploader._id || r.uploader.id,
        username: r.uploader.username
      } : null;

      return {
        ...r,
        _id: r._id.toString(),
        id: r._id.toString(),
        uploader
      };
    });

    res.json({
      success: true,
      data: { resources: resourcesWithId }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取最新资源
 */
async function getLatestResources(req, res, next) {
  try {
    const { limit = 10 } = req.query;

    const resources = await Resource.find({
      is_public: true,
      status: 'approved'
    })
    .populate('uploader', 'id username')
    .populate('college', 'id name')
    .populate('major', 'id name')
    .populate('general_course', 'id name')
    .populate('category', 'id name')
    .sort({ created_at: -1 })
    .limit(parseInt(limit))
    .lean();

    // 转换 _id 为 id，并处理已注销用户
    const resourcesWithId = resources.map(r => {
      const uploader = r.uploader ? {
        id: r.uploader._id || r.uploader.id,
        username: r.uploader.username
      } : null;

      return {
        ...r,
        _id: r._id.toString(),
        id: r._id.toString(),
        uploader
      };
    });

    res.json({
      success: true,
      data: { resources: resourcesWithId }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 添加收藏
 */
async function addFavorite(req, res, next) {
  try {
    const { id } = req.params;

    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: '资源不存在'
      });
    }

    // 检查是否已收藏
    const existing = await Favorite.findOne({
      user: req.user._id,
      resource: id
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: '已经收藏过了'
      });
    }

    await Favorite.create({
      user: req.user._id,
      resource: id
    });

    // 清除相关缓存
    await deleteCachedPattern(`resource:${id}`);
    await deleteCachedPattern(`user:${req.user._id}:favorites`);

    res.json({
      success: true,
      message: '收藏成功'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 取消收藏
 */
async function removeFavorite(req, res, next) {
  try {
    const { id } = req.params;

    const favorite = await Favorite.findOne({
      user: req.user._id,
      resource: id
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: '未收藏该资源'
      });
    }

    await favorite.deleteOne();

    // 清除相关缓存
    await deleteCachedPattern(`resource:${id}`);
    await deleteCachedPattern(`user:${req.user._id}:favorites`);

    res.json({
      success: true,
      message: '取消收藏成功'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取用户收藏列表
 */
async function getUserFavorites(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [favorites, total] = await Promise.all([
      Favorite.find({ user: req.user._id })
        .populate({
          path: 'resource',
          populate: [
            { path: 'college', select: 'id name' },
            { path: 'major', select: 'id name' },
            { path: 'general_course', select: 'id name' }
          ]
        })
        .sort({ created_at: -1 })
        .limit(parseInt(limit))
        .skip(offset)
        .lean(),
      Favorite.countDocuments({ user: req.user._id })
    ]);

    const resources = favorites.map(f => f.resource).filter(r => r);

    res.json({
      success: true,
      data: {
        favorites: resources,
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
  getResources,
  getResourceById,
  getPopularResources,
  getLatestResources,
  addFavorite,
  removeFavorite,
  getUserFavorites
};
