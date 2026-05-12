const mongoose = require('mongoose');

const aiChatHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  role: {
    type: String,
    enum: ['student', 'lecturer', 'admin'],
    required: true
  },
  messages: [
    {
      role: {
        type: String,
        enum: ['user', 'model'],
        required: true
      },
      content: {
        type: String,
        required: true
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }
  ],
  lastInteraction: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Ensure we only keep recent history if needed, or index for fast retrieval
aiChatHistorySchema.index({ userId: 1, lastInteraction: -1 });

module.exports = mongoose.model('AIChatHistory', aiChatHistorySchema);
