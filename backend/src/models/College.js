const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const collegeSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    unique: true,
    trim: true
  },
  description: String,
  is_general: {
    type: Boolean,
    default: false
  },
  sort_order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// 索引
collegeSchema.index({ code: 1 });
collegeSchema.index({ is_general: 1 });
collegeSchema.index({ sort_order: 1 });

module.exports = mongoose.model('College', collegeSchema);
