const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  student_id: {
    type: String,
    required: false,
    unique: true,
    sparse: true, // 允许多个 null 值
    trim: true
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  password_hash: {
    type: String,
    required: true
  },
  college: {
    type: Schema.Types.ObjectId,
    ref: 'College'
  },
  major: {
    type: Schema.Types.ObjectId,
    ref: 'Major'
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  },
  avatar: String,
  upload_count: {
    type: Number,
    default: 0
  },
  download_count: {
    type: Number,
    default: 0
  },
  is_active: {
    type: Boolean,
    default: true
  },
  deleted_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// 索引（student_id 已在字段定义中设置为 unique sparse）
userSchema.index({ email: 1 });
userSchema.index({ college: 1 });
userSchema.index({ major: 1 });
userSchema.index({ role: 1 });

// 虚拟字段：不存储在数据库中
userSchema.virtual('uploads', {
  ref: 'Resource',
  localField: '_id',
  foreignField: 'uploader'
});

module.exports = mongoose.model('User', userSchema);
