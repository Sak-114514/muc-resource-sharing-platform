const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// 连接数据库
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/learning_platform';

// 导出函数
async function exportData() {
  console.log('🔗 正在连接数据库...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ 数据库连接成功！');

  // 获取所有集合
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log(`📊 找到 ${collections.length} 个集合`);

  // 创建备份目录
  const backupDir = path.join(__dirname, '../../backup');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  // 导出每个集合
  for (const collection of collections) {
    const collectionName = collection.name;
    console.log(`📦 正在导出: ${collectionName}...`);

    const data = await mongoose.connection.db.collection(collectionName).find({}).toArray();

    const filePath = path.join(backupDir, `${collectionName}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    console.log(`✅ ${collectionName}: ${data.length} 条记录`);
  }

  console.log('\n🎉 数据导出完成！');
  console.log(`📁 备份文件位置: ${backupDir}`);

  await mongoose.connection.close();
}

// 执行导出
exportData().catch(err => {
  console.error('❌ 导出失败:', err);
  process.exit(1);
});
