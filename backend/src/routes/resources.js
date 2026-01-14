const express = require('express');
const router = express.Router();
const {
  getResources,
  getResourceById,
  getPopularResources,
  getLatestResources,
  addFavorite,
  removeFavorite,
  getUserFavorites
} = require('../controllers/resourceController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// 所有路由都支持可选认证（登录和未登录都可以访问）
router.use(optionalAuth);

/**
 * @route   GET /api/resources
 * @desc    获取资源列表（分页，支持筛选）
 * @query   page, limit, college_id, major_id, general_course_id, category_id, file_type, sort_by, sort_order
 * @access  Public
 */
router.get('/', getResources);

/**
 * @route   GET /api/resources/popular
 * @desc    获取热门资源
 * @query   limit, days
 * @access  Public
 */
router.get('/popular', getPopularResources);

/**
 * @route   GET /api/resources/latest
 * @desc    获取最新资源
 * @query   limit
 * @access  Public
 */
router.get('/latest', getLatestResources);

/**
 * @route   GET /api/resources/favorites
 * @desc    获取用户收藏列表
 * @access  Private
 */
router.get('/favorites', authenticateToken, getUserFavorites);

/**
 * @route   GET /api/resources/:id
 * @desc    获取资源详情
 * @access  Public
 */
router.get('/:id', getResourceById);

/**
 * @route   POST /api/resources/:id/favorite
 * @desc    添加收藏
 * @access  Private
 */
router.post('/:id/favorite', authenticateToken, addFavorite);

/**
 * @route   DELETE /api/resources/:id/favorite
 * @desc    取消收藏
 * @access  Private
 */
router.delete('/:id/favorite', authenticateToken, removeFavorite);

module.exports = router;
