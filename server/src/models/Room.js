import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: function() { return this.type === 'group'; }
  },
  type: {
    type: String,
    enum: ['direct', 'group'],
    required: true
  },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isAdmin: { type: Boolean, default: false },
    joinedAt: { type: Date, default: Date.now }
  }],
  avatar: {
    type: String,
    default: null
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }
}, {
  timestamps: true
});

// Indexes
roomSchema.index({ 'members.user': 1 });
roomSchema.index({ type: 1, 'members.user': 1 });

const Room = mongoose.model('Room', roomSchema);

export default Room;
