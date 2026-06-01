import { User } from '../models/User.model.js';
import { Auction } from '../models/Auction.model.js';
import { Bid } from '../models/Bid.model.js';
import { Report } from '../models/Report.model.js';
import { AdminLog } from '../models/AdminLog.model.js';
import { Notification } from '../models/Notification.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPagination, buildPaginatedResponse } from '../utils/pagination.js';
import { logAdminAction } from '../services/adminLog.service.js';
import { notifyAuctionApproved, notifyAuctionRejected } from '../services/notification.service.js';
import { emitAuctionEnd } from '../services/socket.service.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalUsers, bannedUsers, totalAuctions, pendingAuctions,
    activeAuctions, soldAuctions, totalBids, pendingReports,
    newUsersToday, soldAuctionDocs,
  ] = await Promise.all([
    User.countDocuments({ role: { $ne: 'admin' } }),
    User.countDocuments({ isBanned: true }),
    Auction.countDocuments(),
    Auction.countDocuments({ approved: false, status: 'pending' }),
    Auction.countDocuments({ status: 'active' }),
    Auction.countDocuments({ status: 'sold' }),
    Bid.countDocuments(),
    Report.countDocuments({ status: 'pending' }),
    User.countDocuments({ role: { $ne: 'admin' }, createdAt: { $gte: startOfToday } }),
    Auction.find({ status: 'sold' }).select('currentBid').lean(),
  ]);

  const totalRevenue = soldAuctionDocs.reduce((sum, a) => sum + (a.currentBid || 0), 0);

  const recentUsers = await User.find({ role: { $ne: 'admin' } })
    .sort({ createdAt: -1 }).limit(5).lean();
  const recentAuctions = await Auction.find()
    .populate('seller', 'name').sort({ createdAt: -1 }).limit(5).lean();

  return res.json(new ApiResponse(200, {
    stats: {
      totalUsers, bannedUsers, totalAuctions,
      pendingApprovals: pendingAuctions,
      activeAuctions, soldAuctions, totalBids,
      reportedListings: pendingReports,
      newUsersToday, totalRevenue,
      platformFeeRate: 5,
    },
    recentUsers,
    recentAuctions,
  }));
});

export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isBanned) filter.isBanned = req.query.isBanned === 'true';
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  const usersWithStatus = users.map((u) => ({ ...u, status: u.isBanned ? 'banned' : 'active' }));
  return res.json(new ApiResponse(200, buildPaginatedResponse(usersWithStatus, total, page, limit)));
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, 'User not found');

  if (target._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot change your own status');
  }

  if (target.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount <= 1 && status === 'banned') {
      throw new ApiError(400, 'Cannot ban the last admin');
    }
  }

  target.isBanned = ['banned', 'suspended'].includes(status);
  await target.save();

  await logAdminAction({
    adminId: req.user._id,
    action: status === 'banned' ? 'BAN_USER' : 'UNBAN_USER',
    targetType: 'User',
    targetId: target._id,
    details: { email: target.email },
  });

  return res.json(new ApiResponse(200, { user: target }, `User ${status}`));
});

export const getPendingAuctions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [auctions, total] = await Promise.all([
    Auction.find({ approved: false, status: 'pending' })
      .populate('seller', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Auction.countDocuments({ approved: false, status: 'pending' }),
  ]);
  return res.json(new ApiResponse(200, buildPaginatedResponse(auctions, total, page, limit)));
});

export const approveAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id).populate('seller', '_id name');
  if (!auction) throw new ApiError(404, 'Auction not found');
  if (auction.approved) throw new ApiError(400, 'Auction already approved');

  const now = new Date();
  auction.approved = true;
  auction.featured = true;
  auction.status = auction.startTime <= now ? 'active' : 'pending';
  await auction.save();

  await notifyAuctionApproved(auction.seller._id, auction.title, auction._id);
  await logAdminAction({
    adminId: req.user._id,
    action: 'APPROVE_AUCTION',
    targetType: 'Auction',
    targetId: auction._id,
    details: { title: auction.title },
  });

  return res.json(new ApiResponse(200, { auction }, 'Auction approved'));
});

export const rejectAuction = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason) throw new ApiError(400, 'Rejection reason is required');

  const auction = await Auction.findById(req.params.id).populate('seller', '_id name');
  if (!auction) throw new ApiError(404, 'Auction not found');

  auction.status = 'cancelled';
  await auction.save();

  await notifyAuctionRejected(auction.seller._id, auction.title, reason);
  await logAdminAction({
    adminId: req.user._id,
    action: 'REJECT_AUCTION',
    targetType: 'Auction',
    targetId: auction._id,
    details: { title: auction.title, reason },
  });

  return res.json(new ApiResponse(200, {}, 'Auction rejected'));
});

export const getAllAuctions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) {
    filter.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [auctions, total] = await Promise.all([
    Auction.find(filter).populate('seller', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Auction.countDocuments(filter),
  ]);
  return res.json(new ApiResponse(200, buildPaginatedResponse(auctions, total, page, limit)));
});

export const adminDeleteAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found');

  await Bid.deleteMany({ auction: auction._id });
  await auction.deleteOne();

  await logAdminAction({
    adminId: req.user._id,
    action: 'DELETE_AUCTION',
    targetType: 'Auction',
    targetId: auction._id,
    details: { title: auction.title },
  });

  return res.json(new ApiResponse(200, {}, 'Auction deleted'));
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found');
  auction.featured = !auction.featured;
  await auction.save();

  await logAdminAction({
    adminId: req.user._id,
    action: auction.featured ? 'FEATURE_AUCTION' : 'UNFEATURE_AUCTION',
    targetType: 'Auction',
    targetId: auction._id,
    details: { title: auction.title },
  });

  return res.json(new ApiResponse(200, { featured: auction.featured }, `Auction ${auction.featured ? 'featured' : 'unfeatured'}`));
});

export const forceEndAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id).populate('seller', '_id name');
  if (!auction) throw new ApiError(404, 'Auction not found');
  if (!['active', 'pending'].includes(auction.status)) {
    throw new ApiError(400, 'Auction cannot be force-ended in its current state');
  }

  const sold = !!auction.highestBidder;
  auction.status = sold ? 'sold' : 'ended';
  auction.endTime = new Date();
  await auction.save();

  emitAuctionEnd(auction._id.toString(), { auctionId: auction._id, winner: auction.highestBidder, amount: auction.currentBid });

  const { notifyAuctionWon, notifyAuctionEnded } = await import('../services/notification.service.js');
  if (sold) await notifyAuctionWon(auction.highestBidder, auction.title, auction.currentBid, auction._id);
  await notifyAuctionEnded(auction.seller._id, auction.title, auction._id, sold);

  await logAdminAction({
    adminId: req.user._id,
    action: 'FORCE_END_AUCTION',
    targetType: 'Auction',
    targetId: auction._id,
    details: { title: auction.title },
  });

  return res.json(new ApiResponse(200, {}, 'Auction force-ended'));
});

export const getReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reporter', 'name email')
      .populate('auction', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(reports, total, page, limit)));
});

export const resolveReport = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['resolved', 'dismissed'].includes(status)) {
    throw new ApiError(400, 'Status must be resolved or dismissed');
  }

  const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!report) throw new ApiError(404, 'Report not found');

  await logAdminAction({
    adminId: req.user._id,
    action: `REPORT_${status.toUpperCase()}`,
    targetType: 'Report',
    targetId: report._id,
  });

  return res.json(new ApiResponse(200, { report }, `Report ${status}`));
});

export const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const soldAuctions = await Auction.find({ status: 'sold' }).select('currentBid category updatedAt').lean();

  const totalRevenue = soldAuctions.reduce((s, a) => s + (a.currentBid || 0), 0);

  const revenueByCategory = {};
  soldAuctions.forEach((a) => {
    revenueByCategory[a.category] = (revenueByCategory[a.category] || 0) + a.currentBid;
  });

  const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentSales = soldAuctions.filter((a) => new Date(a.updatedAt) > last30Days);
  const recentRevenue = recentSales.reduce((s, a) => s + a.currentBid, 0);

  const monthlyBuckets = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    d.setMonth(d.getMonth() - i);
    const end = new Date(d);
    end.setMonth(end.getMonth() + 1);
    monthlyBuckets.push({ month: d.toLocaleString('en', { month: 'short' }), start: d, end, revenue: 0 });
  }
  soldAuctions.forEach((a) => {
    const saleDate = new Date(a.updatedAt);
    const bucket = monthlyBuckets.find((m) => saleDate >= m.start && saleDate < m.end);
    if (bucket) bucket.revenue += a.currentBid || 0;
  });

  return res.json(new ApiResponse(200, {
    totalRevenue,
    totalSoldAuctions: soldAuctions.length,
    revenueByCategory,
    recentRevenue,
    recentSalesCount: recentSales.length,
    months: monthlyBuckets.map((m) => ({ month: m.month, revenue: m.revenue })),
  }));
});

export const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new ApiError(400, 'Name, email, and password are required');

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already registered');

  const admin = await User.create({ name, email, password, role: 'admin', activeRole: 'admin' });

  await logAdminAction({
    adminId: req.user._id,
    action: 'CREATE_ADMIN',
    targetType: 'User',
    targetId: admin._id,
    details: { email: admin.email },
  });

  return res.status(201).json(new ApiResponse(201, { user: admin.toPublicJSON() }, 'Admin created'));
});

export const getAllBids = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.auction) filter.auction = req.query.auction;
  if (req.query.bidder) filter.bidder = req.query.bidder;

  const [bids, total] = await Promise.all([
    Bid.find(filter)
      .populate('bidder', 'name email')
      .populate('auction', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Bid.countDocuments(filter),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(bids, total, page, limit)));
});

const recomputeAuctionBidState = async (auctionId) => {
  const auction = await Auction.findById(auctionId);
  if (!auction) return;
  const top = await Bid.findOne({ auction: auctionId }).sort({ amount: -1, createdAt: -1 });
  const count = await Bid.countDocuments({ auction: auctionId });
  auction.bidCount = count;
  if (top) {
    auction.currentBid = top.amount;
    auction.highestBidder = top.bidder;
  } else {
    auction.currentBid = auction.startingPrice;
    auction.highestBidder = null;
  }
  await auction.save();
};

export const adminUpdateBid = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0) {
    throw new ApiError(400, 'Valid positive amount is required');
  }
  const bid = await Bid.findByIdAndUpdate(req.params.id, { amount }, { new: true });
  if (!bid) throw new ApiError(404, 'Bid not found');

  await recomputeAuctionBidState(bid.auction);
  await logAdminAction({
    adminId: req.user._id,
    action: 'UPDATE_BID',
    targetType: 'Bid',
    targetId: bid._id,
    details: { amount },
  });
  return res.json(new ApiResponse(200, { bid }, 'Bid updated'));
});

export const adminDeleteBid = asyncHandler(async (req, res) => {
  const bid = await Bid.findByIdAndDelete(req.params.id);
  if (!bid) throw new ApiError(404, 'Bid not found');

  await recomputeAuctionBidState(bid.auction);
  await logAdminAction({
    adminId: req.user._id,
    action: 'DELETE_BID',
    targetType: 'Bid',
    targetId: bid._id,
    details: { auction: bid.auction.toString(), amount: bid.amount },
  });
  return res.json(new ApiResponse(200, {}, 'Bid deleted'));
});

export const resetDemoData = asyncHandler(async (req, res) => {
  const admin = await User.findOne({ role: 'admin' });
  if (!admin) throw new ApiError(404, 'No admin user found');

  const demoAuctions = await Auction.find({ seller: admin._id });
  const ids = demoAuctions.map((a) => a._id);

  const deleted = await Bid.deleteMany({ auction: { $in: ids } });

  for (const a of demoAuctions) {
    a.currentBid = a.startingPrice;
    a.bidCount = 0;
    a.highestBidder = null;
    if (a.status !== 'active') a.status = 'active';
    a.approved = true;
    await a.save();
  }

  await logAdminAction({
    adminId: req.user._id,
    action: 'RESET_DEMO_DATA',
    targetType: 'Auction',
    targetId: req.user._id,
    details: { auctionsReset: demoAuctions.length, bidsDeleted: deleted.deletedCount },
  });

  return res.json(new ApiResponse(200, {
    auctionsReset: demoAuctions.length,
    bidsDeleted: deleted.deletedCount,
  }, 'Demo data reset'));
});

export const getLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.adminId) filter.admin = req.query.adminId;
  if (req.query.targetType) filter.targetType = req.query.targetType;

  const [logs, total] = await Promise.all([
    AdminLog.find(filter)
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AdminLog.countDocuments(filter),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(logs, total, page, limit)));
});
