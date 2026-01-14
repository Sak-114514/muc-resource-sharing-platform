const express = require('express');
const router = express.Router();
const { uploadResource, uploadMultipleResources } = require('../controllers/uploadController');
const { authenticateToken } = require('../middleware/auth');
const { uploadMiddleware, uploadMultipleMiddleware } = require('../utils/upload');

/**
 * @route   POST /api/upload
 * @desc    上传单个资源
 * @access  Private
 */
router.post('/', authenticateToken, uploadMiddleware, uploadResource);

/**
 * @route   POST /api/upload/multiple
 * @desc    批量上传资源
 * @access  Private
 */
router.post('/multiple', authenticateToken, uploadMultipleMiddleware, uploadMultipleResources);

module.exports = router;
