const express = require('express');
const router = express.Router();
const {
  downloadResource,
  previewImage,
  getDownloadHistory
} = require('../controllers/downloadController');
const { authenticateToken } = require('../middleware/auth');

/**
 * @route   GET /api/download/:id
 * @desc    下载资源
 * @access  Private
 */
router.get('/:id', authenticateToken, downloadResource);

/**
 * @route   GET /api/download/:id/preview
 * @desc    预览图片
 * @access  Private
 */
router.get('/:id/preview', authenticateToken, previewImage);

/**
 * @route   GET /api/download/history/user
 * @desc    获取用户下载历史
 * @access  Private
 */
router.get('/history/user', authenticateToken, getDownloadHistory);

module.exports = router;
