require('dotenv').config();
const { connectDB } = require('../config/database');
const {
  College,
  Major,
  GeneralCourse,
  Category
} = require('../models');
const fs = require('fs');
const path = require('path');
const { deleteCachedPattern } = require('../config/redis');

/**
 * 同步学院专业课程配置
 */
async function syncAcademics() {
  try {
    console.log('开始同步学院专业课程配置...');

    // 连接数据库
    await connectDB();

    // 读取配置文件
    const configPath = path.join(__dirname, '../config/academic-data.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    let createdColleges = 0;
    let updatedColleges = 0;
    let createdMajors = 0;
    let createdCourses = 0;
    let createdCategories = 0;

    // 1. 同步通识课程
    console.log('\n同步通识课程...');
    for (const courseData of config.generalCourses) {
      const course = await GeneralCourse.findOneAndUpdate(
        { code: courseData.code },
        {
          name: courseData.name,
          description: courseData.description,
          credits: courseData.credits
        },
        { upsert: true, new: true }
      );

      if (course.wasNew) createdCourses++;
    }

    // 2. 同步学院和专业
    console.log('同步学院和专业...');

    // 确保通识课虚拟学院存在
    await College.findOneAndUpdate(
      { code: 'GENERAL' },
      {
        name: '通识必修课',
        description: '所有学生必修的通识课程',
        is_general: true,
        sort_order: 0
      },
      { upsert: true, new: true }
    );

    for (const collegeData of config.colleges) {
      const college = await College.findOneAndUpdate(
        { code: collegeData.code },
        {
          name: collegeData.name,
          description: collegeData.description,
          is_general: false,
          sort_order: 0
        },
        { upsert: true, new: true }
      );

      if (college.wasNew || college.createdAt === college.updatedAt) {
        createdColleges++;
      } else {
        updatedColleges++;
      }

      // 同步专业
      for (const majorData of collegeData.majors) {
        const major = await Major.findOneAndUpdate(
          { code: majorData.code },
          {
            name: majorData.name,
            description: majorData.description,
            college: college._id
          },
          { upsert: true, new: true }
        );

        if (major.wasNew) createdMajors++;
      }
    }

    // 3. 同步资源分类
    console.log('同步资源分类...');
    for (const categoryData of config.resourceCategories) {
      const category = await Category.findOneAndUpdate(
        { name: categoryData.name },
        {
          description: categoryData.description
        },
        { upsert: true, new: true }
      );

      if (category.wasNew) createdCategories++;
    }

    // 清除缓存（如果Redis可用）
    try {
      await deleteCachedPattern('colleges:*');
      await deleteCachedPattern('academic:*');
      console.log('✓ 清除缓存完成');
    } catch (error) {
      // Redis不可用，忽略
    }

    console.log('\n=================================');
    console.log('同步完成！');
    console.log('=================================');
    console.log('\n统计:');
    console.log(`  - 新建学院: ${createdColleges} 个`);
    console.log(`  - 更新学院: ${updatedColleges} 个`);
    console.log(`  - 新建专业: ${createdMajors} 个`);
    console.log(`  - 通识课程: ${config.generalCourses.length} 门`);
    console.log(`  - 资源分类: ${config.resourceCategories.length} 个`);

    process.exit(0);
  } catch (error) {
    console.error('同步失败:', error);
    process.exit(1);
  }
}

// 运行同步
syncAcademics();
