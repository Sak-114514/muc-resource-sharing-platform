const express = require('express');
const router = express.Router();
const { search, searchSuggestions } = require('../controllers/searchController');
const { optionalAuth } = require('../middleware/auth');

// 支持可选认证
router.use(optionalAuth);

/**
 * @route   GET /api/search
 * @desc    搜索资源
 * @query   q (关键词), college_id, major_id, general_course_id, category_id, file_type, page, limit
 * @access  Public
 */
router.get('/', search);

/**
 * @route   GET /api/search/suggestions
 * @desc    获取搜索建议
 * @query   q (关键词)
 * @access  Public
 */
router.get('/suggestions', searchSuggestions);

module.exports = router;
