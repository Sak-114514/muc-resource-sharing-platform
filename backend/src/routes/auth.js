const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getCurrentUser,
  updateUser,
  changePassword,
  deleteAccount
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

/**
 * @route   POST /api/auth/register
 * @desc    用户注册
 * @access  Public
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/login
 * @desc    用户登录
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   GET /api/auth/me
 * @desc    获取当前用户信息
 * @access  Private
 */
router.get('/me', authenticateToken, getCurrentUser);

/**
 * @route   PUT /api/auth/profile
 * @desc    更新用户信息
 * @access  Private
 */
router.put('/profile', authenticateToken, updateUser);

/**
 * @route   PUT /api/auth/change-password
 * @desc    修改密码
 * @access  Private
 */
router.put('/change-password', authenticateToken, changePassword);

/**
 * @route   DELETE /api/auth/account
 * @desc    注销账号
 * @access  Private
 */
router.delete('/account', authenticateToken, deleteAccount);

module.exports = router;
