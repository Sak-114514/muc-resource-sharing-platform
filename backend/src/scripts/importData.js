const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// 连接数据库
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/learning_platform';

// 导入函数
async function importData() {
  console.log('🔗 正在连接数据库...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ 数据库连接成功！');

  // 备份目录
  const backupDir = path.join(__dirname, '../../backup');

  if (!fs.existsSync(backupDir)) {
    console.error('❌ 备份目录不存在:', backupDir);
    process.exit(1);
  }

  // 获取所有备份文件
  const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.json'));

  if (files.length === 0) {
    console.error('❌ 没有找到备份文件');
    process.exit(1);
  }

  console.log(`📊 找到 ${files.length} 个备份文件\n`);

  // 导入每个文件
  for (const file of files) {
    const collectionName = path.basename(file, '.json');
    console.log(`📦 正在导入: ${collectionName}...`);

    const filePath = path.join(backupDir, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    if (data.length > 0) {
      // 清空现有数据
      await mongoose.connection.db.collection(collectionName).deleteMany({});
      // 插入新数据
      await mongoose.connection.db.collection(collectionName).insertMany(data);
      console.log(`✅ ${collectionName}: 导入 ${data.length} 条记录`);
    } else {
      console.log(`⚠️  ${collectionName}: 没有数据`);
    }
  }

  console.log('\n🎉 数据导入完成！');

  await mongoose.connection.close();
}

// 执行导入
importData().catch(err => {
  console.error('❌ 导入失败:', err);
  process.exit(1);
});
