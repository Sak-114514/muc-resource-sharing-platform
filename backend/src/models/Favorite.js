const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const favoriteSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resource: {
    type: Schema.Types.ObjectId,
    ref: 'Resource',
    required: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false }
});

// 索引
favoriteSchema.index({ user: 1, resource: 1 }, { unique: true });
favoriteSchema.index({ user: 1 });
favoriteSchema.index({ resource: 1 });

module.exports = mongoose.model('Favorite', favoriteSchema);
