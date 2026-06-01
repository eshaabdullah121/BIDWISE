import mongoose from 'mongoose';

const adminLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    targetType: {
      type: String,
      enum: ['User', 'Auction', 'Bid', 'Report', 'System'],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

adminLogSchema.index({ admin: 1 });
adminLogSchema.index({ createdAt: -1 });
adminLogSchema.index({ targetType: 1, targetId: 1 });

export const AdminLog = mongoose.model('AdminLog', adminLogSchema);
