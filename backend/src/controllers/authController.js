const bcrypt = require('bcryptjs');
const { User, College, Major, Resource, Favorite, DownloadRecord } = require('../models');
const { generateAccessToken } = require('../utils/jwt');
const { setCached, deleteCachedPattern } = require('../config/redis');

/**
 * 用户注册
 */
async function register(req, res, next) {
  try {
    const { username, password, college_id } = req.body;

    // 验证必填字段
    if (!username || !password || !college_id) {
      return res.status(400).json({
        success: false,
        message: '用户名、密码和学院为必填项'
      });
    }

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: '该用户名已被注册'
      });
    }

    // 验证学院是否存在
    const college = await College.findById(college_id);
    if (!college) {
      return res.status(400).json({
        success: false,
        message: '指定的学院不存在'
      });
    }

    // 加密密码
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // 创建用户
    const user = await User.create({
      username,
      password_hash,
      college: college_id,
      role: 'student'
    });

    // 生成token
    const token = generateAccessToken(user._id);

    // 返回用户信息（不包含密码）
    const userResponse = {
      id: user._id,
      username: user.username,
      college_id: user.college,
      role: user.role,
      avatar: user.avatar
    };

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        user: userResponse,
        token
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 用户登录
 */
async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    // 验证必填字段
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码为必填项'
      });
    }

    // 查找用户
    const user = await User.findOne({ username })
      .populate('college', 'id name')
      .populate('major', 'id name');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 检查账号状态
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: '账号已被禁用'
      });
    }

    // 生成token
    const token = generateAccessToken(user._id);

    // 返回用户信息
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      college: user.college,
      major: user.major,
      role: user.role,
      avatar: user.avatar
    };

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: userResponse,
        token
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取当前用户信息
 */
async function getCurrentUser(req, res, next) {
  try {
    // req.user 是从中间件注入的
    const user = await User.findById(req.user._id)
      .select('-password_hash')
      .populate('college', 'id name')
      .populate('major', 'id name')
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 更新用户信息
 */
async function updateUser(req, res, next) {
  try {
    const { username, email, avatar } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 更新字段
    if (username) user.username = username;
    if (email) user.email = email;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.json({
      success: true,
      message: '更新成功',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 修改密码
 */
async function changePassword(req, res, next) {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: '旧密码和新密码为必填项'
      });
    }

    const user = await User.findById(req.user._id);

    // 验证旧密码
    const isValidPassword = await bcrypt.compare(old_password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '旧密码错误'
      });
    }

    // 加密新密码
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
    user.password_hash = await bcrypt.hash(new_password, saltRounds);
    await user.save();

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 注销账号
 */
async function deleteAccount(req, res, next) {
  try {
    const userId = req.user._id;

    // 检查是否为管理员账号
    const user = await User.findById(userId);
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: '管理员账号不能注销'
      });
    }

    // 保存用户名用于显示
    const deletedUsername = `已注销用户_${userId.toString().slice(-6)}`;

    // 1. 删除所有收藏记录
    await Favorite.deleteMany({ user: userId });

    // 2. 删除所有下载记录
    await DownloadRecord.deleteMany({ user: userId });

    // 3. 更新资源：将uploader设置为null并标记为已注销用户
    await Resource.updateMany(
      { uploader: userId },
      {
        uploader: null,
        deleted_uploader_name: deletedUsername
      }
    );

    // 4. 软删除用户：标记为已删除，清空敏感信息
    await User.findByIdAndUpdate(userId, {
      username: deletedUsername,
      password_hash: null,
      email: null,
      avatar: null,
      is_active: false,
      deleted_at: new Date(),
      student_id: null
    });

    // 清除缓存
    await deleteCachedPattern(`user:${userId}:*`);
    await deleteCachedPattern(`resource:*`);

    res.json({
      success: true,
      message: '账号已成功注销'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getCurrentUser,
  updateUser,
  changePassword,
  deleteAccount
};
