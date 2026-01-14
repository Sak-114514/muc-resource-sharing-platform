const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const majorSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    trim: true
  },
  description: String,
  college: {
    type: Schema.Types.ObjectId,
    ref: 'College',
    required: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// 索引
majorSchema.index({ college: 1 });
majorSchema.index({ code: 1 });

module.exports = mongoose.model('Major', majorSchema);
