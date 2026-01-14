const express = require('express');
const router = express.Router();
const {
  getColleges,
  getCollegeById,
  getMajors,
  getGeneralCourses,
  getCategories,
  getAcademicOverview
} = require('../controllers/academicController');

/**
 * @route   GET /api/academic/overview
 * @desc    获取学术数据总览（导航菜单用）
 * @access  Public
 */
router.get('/overview', getAcademicOverview);

/**
 * @route   GET /api/academic/colleges
 * @desc    获取所有学院
 * @access  Public
 */
router.get('/colleges', getColleges);

/**
 * @route   GET /api/academic/colleges/:id
 * @desc    获取学院详情（包含专业）
 * @access  Public
 */
router.get('/colleges/:id', getCollegeById);

/**
 * @route   GET /api/academic/colleges/:college_id/majors
 * @desc    获取指定学院的专业列表
 * @access  Public
 */
router.get('/colleges/:college_id/majors', getMajors);

/**
 * @route   GET /api/academic/general-courses
 * @desc    获取所有通识课程
 * @access  Public
 */
router.get('/general-courses', getGeneralCourses);

/**
 * @route   GET /api/academic/categories
 * @desc    获取所有资源分类
 * @access  Public
 */
router.get('/categories', getCategories);

module.exports = router;
