const { College, Major, GeneralCourse, Category } = require('../models');
const { getCached, setCached } = require('../config/redis');

/**
 * 获取所有学院（包括通识课虚拟学院）
 */
async function getColleges(req, res, next) {
  try {
    // 尝试从缓存获取
    const cacheKey = 'colleges:all';
    let colleges = await getCached(cacheKey);

    if (!colleges) {
      colleges = await College.find({})
        .sort({ is_general: -1, sort_order: 1, _id: 1 })
        .lean();

      // 将 _id 转换为字符串
      colleges = colleges.map(college => ({
        ...college,
        _id: college._id.toString()
      }));

      // 缓存1天
      await setCached(cacheKey, colleges, 86400);
    } else {
      // 确保缓存中的 _id 也是字符串
      colleges = colleges.map(college => ({
        ...college,
        _id: college._id.toString ? college._id.toString() : college._id
      }));
    }

    res.json({
      success: true,
      data: { colleges }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取学院详情（包含专业）
 */
async function getCollegeById(req, res, next) {
  try {
    const { id } = req.params;

    const college = await College.findById(id).lean();

    if (!college) {
      return res.status(404).json({
        success: false,
        message: '学院不存在'
      });
    }

    // 获取专业列表
    const majors = await Major.find({ college: id })
      .select('id name code description')
      .lean();

    const collegeWithMajors = {
      ...college,
      majors
    };

    res.json({
      success: true,
      data: { college: collegeWithMajors }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取指定学院的专业列表
 */
async function getMajors(req, res, next) {
  try {
    const { college_id } = req.params;

    // 验证学院是否存在
    const college = await College.findById(college_id).lean();
    if (!college) {
      return res.status(404).json({
        success: false,
        message: '学院不存在'
      });
    }

    // 尝试从缓存获取
    const cacheKey = `college:${college_id}:majors`;
    let majors = await getCached(cacheKey);

    if (!majors) {
      majors = await Major.find({ college: college_id })
        .sort({ _id: 1 })
        .lean();

      // 缓存1天
      await setCached(cacheKey, majors, 86400);
    }

    res.json({
      success: true,
      data: { majors }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取所有通识课程
 */
async function getGeneralCourses(req, res, next) {
  try {
    // 尝试从缓存获取
    const cacheKey = 'general_courses:all';
    let courses = await getCached(cacheKey);

    if (!courses) {
      courses = await GeneralCourse.find({})
        .sort({ _id: 1 })
        .lean();

      // 缓存1天
      await setCached(cacheKey, courses, 86400);
    }

    res.json({
      success: true,
      data: { courses }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取所有资源分类
 */
async function getCategories(req, res, next) {
  try {
    // 尝试从缓存获取
    const cacheKey = 'categories:all';
    let categories = await getCached(cacheKey);

    if (!categories) {
      categories = await Category.find({})
        .sort({ _id: 1 })
        .lean();

      // 缓存1天
      await setCached(cacheKey, categories, 86400);
    }

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取学术数据总览（用于导航菜单）
 */
async function getAcademicOverview(req, res, next) {
  try {
    // 尝试从缓存获取
    const cacheKey = 'academic:overview';
    let overview = await getCached(cacheKey);

    if (!overview) {
      const [colleges, generalCourses, categories] = await Promise.all([
        College.find({}).sort({ is_general: -1, sort_order: 1 }).lean(),
        GeneralCourse.find({}).sort({ _id: 1 }).lean(),
        Category.find({}).sort({ _id: 1 }).lean()
      ]);

      // 为每个学院获取专业
      const collegesWithMajors = await Promise.all(
        colleges.map(async (college) => {
          const majors = await Major.find({ college: college._id })
            .select('id name code')
            .lean();
          return {
            ...college,
            majors
          };
        })
      );

      overview = {
        colleges: collegesWithMajors,
        generalCourses,
        categories
      };

      // 缓存1天
      await setCached(cacheKey, overview, 86400);
    }

    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getColleges,
  getCollegeById,
  getMajors,
  getGeneralCourses,
  getCategories,
  getAcademicOverview
};
