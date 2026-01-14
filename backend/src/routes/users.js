const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { User, Resource, Favorite } = require('../models');

/**
 * @route   GET /api/users/uploads
 * @desc    获取用户上传的资源列表
 * @access  Private
 */
router.get('/uploads', authenticateToken, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [resources, total] = await Promise.all([
      Resource.find({ uploader: req.user._id })
        .populate('college', 'name')
        .populate('major', 'name')
        .sort({ created_at: -1 })
        .limit(parseInt(limit))
        .skip(offset)
        .lean(),
      Resource.countDocuments({ uploader: req.user._id })
    ]);

    res.json({
      success: true,
      data: {
        resources,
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
});

/**
 * @route   GET /api/users/stats
 * @desc    获取用户统计数据
 * @access  Private
 */
router.get('/stats', authenticateToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('upload_count download_count')
      .lean();

    const favoriteCount = await Favorite.countDocuments({
      user: req.user._id
    });

    res.json({
      success: true,
      data: {
        upload_count: user.upload_count,
        download_count: user.download_count,
        favorite_count: favoriteCount
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
