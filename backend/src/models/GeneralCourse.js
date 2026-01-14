const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const generalCourseSchema = new Schema({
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
  credits: {
    type: Number,
    min: 0,
    max: 10
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// 索引
generalCourseSchema.index({ code: 1 });

module.exports = mongoose.model('GeneralCourse', generalCourseSchema);
