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

/**
 * 初始化MongoDB数据库
 */
async function initDatabase() {
  try {
    console.log('开始初始化MongoDB数据库...');

    // 连接数据库
    await connectDB();

    // 清空现有数据（开发环境）
    console.log('清空现有数据...');
    await College.deleteMany({});
    await Major.deleteMany({});
    await GeneralCourse.deleteMany({});
    await Category.deleteMany({});

    // 读取学院专业配置文件
    const configPath = path.join(__dirname, '../config/academic-data.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    // 1. 创建通识课虚拟学院
    const generalCollege = await College.create({
      name: '通识必修课',
      code: 'GENERAL',
      is_general: true,
      sort_order: 0,
      description: '所有学生必修的通识课程'
    });
    console.log('✓ 通识课学院创建成功');

    // 2. 创建通识课程
    const generalCourses = [];
    for (const course of config.generalCourses) {
      const created = await GeneralCourse.create({
        name: course.name,
        code: course.code,
        description: course.description,
        credits: course.credits
      });
      generalCourses.push(created);
    }
    console.log(`✓ 创建 ${generalCourses.length} 门通识课程`);

    // 3. 创建学院和专业
    const colleges = [];
    for (const collegeData of config.colleges) {
      const college = await College.create({
        name: collegeData.name,
        code: collegeData.code,
        description: collegeData.description,
        is_general: false,
        sort_order: colleges.length + 1
      });

      // 创建专业
      const majors = [];
      for (const majorData of collegeData.majors) {
        const major = await Major.create({
          name: majorData.name,
          code: majorData.code,
          description: majorData.description,
          college: college._id
        });
        majors.push(major);
      }

      colleges.push({
        ...college.toObject(),
        majors: majors.map(m => m.toObject())
      });
    }
    console.log(`✓ 创建 ${colleges.length} 个学院和 ${colleges.reduce((sum, c) => sum + c.majors.length, 0)} 个专业`);

    // 4. 创建资源分类
    const categories = [];
    for (const categoryData of config.resourceCategories) {
      const category = await Category.create({
        name: categoryData.name,
        description: categoryData.description
      });
      categories.push(category);
    }
    console.log(`✓ 创建 ${categories.length} 个资源分类`);

    console.log('\n=================================');
    console.log('MongoDB数据库初始化完成！');
    console.log('=================================');
    console.log('\n数据统计:');
    console.log(`  - 学院: ${colleges.length + 1} 个（含通识课）`);
    console.log(`  - 专业: ${colleges.reduce((sum, c) => sum + c.majors.length, 0)} 个`);
    console.log(`  - 通识课程: ${generalCourses.length} 门`);
    console.log(`  - 资源分类: ${categories.length} 个`);
    console.log('\n请运行 npm run sync-academics 来同步配置文件的更改');

    process.exit(0);
  } catch (error) {
    console.error('初始化数据库失败:', error);
    process.exit(1);
  }
}

// 运行初始化
initDatabase();
