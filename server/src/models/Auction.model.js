import mongoose from 'mongoose';

const CATEGORIES = [
  'electronics', 'furniture', 'antiques', 'tech', 'fashion',
  'vehicles', 'collectibles', 'books', 'home', 'gaming', 'others',
];

const auctionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
    },
    images: {
      type: [String],
      validate: {
        validator: (v) => v.length <= 10,
        message: 'Maximum 10 images allowed',
      },
      default: [],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startingPrice: {
      type: Number,
      required: [true, 'Starting price is required'],
      min: 0,
    },
    currentBid: {
      type: Number,
      default: 0,
    },
    reservePrice: {
      type: Number,
      default: 0,
    },
    bidIncrement: {
      type: Number,
      required: [true, 'Bid increment is required'],
      min: 1,
      default: 1,
    },
    highestBidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    bidCount: {
      type: Number,
      default: 0,
    },
    buyNowPrice: {
      type: Number,
      default: null,
    },
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'ended', 'sold', 'cancelled'],
      default: 'pending',
    },
    approved: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    condition: {
      type: String,
      enum: ['new', 'used', 'refurbished'],
      required: [true, 'Condition is required'],
    },
    location: {
      type: String,
      default: '',
      trim: true,
    },
    watchers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

auctionSchema.index({ category: 1 });
auctionSchema.index({ status: 1 });
auctionSchema.index({ seller: 1 });
auctionSchema.index({ currentBid: 1 });
auctionSchema.index({ endTime: 1 });
auctionSchema.index({ featured: 1 });
auctionSchema.index({ approved: 1 });
auctionSchema.index({ title: 'text', description: 'text' });

auctionSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug =
      this.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now();
  }
  if (!this.currentBid) {
    this.currentBid = this.startingPrice;
  }
  next();
});

export const Auction = mongoose.model('Auction', auctionSchema);
