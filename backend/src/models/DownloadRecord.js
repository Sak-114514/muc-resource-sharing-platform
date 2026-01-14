const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const downloadRecordSchema = new Schema({
  resource: {
    type: Schema.Types.ObjectId,
    ref: 'Resource',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false }
});

// 索引
downloadRecordSchema.index({ resource: 1 });
downloadRecordSchema.index({ user: 1 });
downloadRecordSchema.index({ created_at: -1 });
// 复合唯一索引：同一用户对同一资源在同一天只记录一次（可选）
downloadRecordSchema.index({ resource: 1, user: 1, created_at: 1 }, { unique: false });

module.exports = mongoose.model('DownloadRecord', downloadRecordSchema);
