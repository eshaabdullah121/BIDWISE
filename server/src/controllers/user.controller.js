import { User } from '../models/User.model.js';
import { Auction } from '../models/Auction.model.js';
import { Bid } from '../models/Bid.model.js';
import { Notification } from '../models/Notification.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPagination, buildPaginatedResponse } from '../utils/pagination.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('watchlist', '_id title slug status currentBid endTime images category')
    .lean();
  return res.json(new ApiResponse(200, { user }));
});

export const getSellerDashboard = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;

  const [totalAuctions, activeAuctions, endedAuctions, soldAuctions, recentAuctions] =
    await Promise.all([
      Auction.countDocuments({ seller: sellerId }),
      Auction.countDocuments({ seller: sellerId, status: 'active' }),
      Auction.countDocuments({ seller: sellerId, status: 'ended' }),
      Auction.countDocuments({ seller: sellerId, status: 'sold' }),
      Auction.find({ seller: sellerId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('highestBidder', 'name')
        .lean(),
    ]);

  const soldAuctionDocs = await Auction.find({ seller: sellerId, status: 'sold' }).lean();
  const totalRevenue = soldAuctionDocs.reduce((sum, a) => sum + a.currentBid, 0);

  const totalBidsOnMyAuctions = await Bid.countDocuments({
    auction: { $in: await Auction.find({ seller: sellerId }).distinct('_id') },
  });

  return res.json(
    new ApiResponse(200, {
      stats: { totalAuctions, activeAuctions, endedAuctions, soldAuctions, totalRevenue, totalBidsOnMyAuctions },
      recentAuctions,
    })
  );
});

export const getWatchlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate({
      path: 'watchlist',
      populate: [
        { path: 'seller', select: 'name avatar' },
        { path: 'highestBidder', select: 'name' },
      ],
    })
    .lean();

  return res.json(new ApiResponse(200, { watchlist: user.watchlist || [] }));
});

export const getActiveBids = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const [bids, total] = await Promise.all([
    Bid.find({ bidder: req.user._id })
      .populate({
        path: 'auction',
        populate: { path: 'seller', select: 'name avatar' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Bid.countDocuments({ bidder: req.user._id }),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(bids, total, page, limit)));
});

export const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments({ user: req.user._id }),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);

  return res.json(new ApiResponse(200, { ...buildPaginatedResponse(notifications, total, page, limit), unreadCount }));
});

export const markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  return res.json(new ApiResponse(200, {}, 'All notifications marked as read'));
});
