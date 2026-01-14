const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const resourceSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  uploader: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  deleted_uploader_name: {
    type: String,
    default: null
  },
  college: {
    type: Schema.Types.ObjectId,
    ref: 'College'
  },
  major: {
    type: Schema.Types.ObjectId,
    ref: 'Major'
  },
  general_course: {
    type: Schema.Types.ObjectId,
    ref: 'GeneralCourse'
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category'
  },
  file_name: {
    type: String,
    required: true
  },
  file_size: {
    type: Number,
    required: true
  },
  file_type: String,
  file_path: {
    type: String,
    required: true
  },
  file_url: String,
  thumbnail_path: String,
  width: Number,
  height: Number,
  download_count: {
    type: Number,
    default: 0
  },
  view_count: {
    type: Number,
    default: 0
  },
  is_public: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// 索引
resourceSchema.index({ uploader: 1 });
resourceSchema.index({ college: 1 });
resourceSchema.index({ major: 1 });
resourceSchema.index({ general_course: 1 });
resourceSchema.index({ category: 1 });
resourceSchema.index({ file_type: 1 });
resourceSchema.index({ status: 1 });
resourceSchema.index({ download_count: -1 });
resourceSchema.index({ created_at: -1 });

// 文本索引（用于搜索）
resourceSchema.index({ title: 'text', description: 'text', file_name: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);
