import path from 'path';
import { Auction } from '../models/Auction.model.js';
import { Bid } from '../models/Bid.model.js';
import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildAuctionQuery, buildSortQuery } from '../utils/queryBuilder.js';
import { getPagination, buildPaginatedResponse } from '../utils/pagination.js';

export const getAuctions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = buildAuctionQuery(req.query);

  filter.approved = true;
  if (!filter.status) filter.status = { $in: ['active', 'ended', 'sold'] };

  const sort = buildSortQuery(req.query.sort);
  const [auctions, total] = await Promise.all([
    Auction.find(filter)
      .populate('seller', 'name avatar')
      .populate('highestBidder', 'name')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Auction.countDocuments(filter),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(auctions, total, page, limit)));
});

export const getAuction = asyncHandler(async (req, res) => {
  const [auction, recentBids] = await Promise.all([
    Auction.findById(req.params.id)
      .populate('seller', 'name avatar email')
      .populate('highestBidder', 'name avatar')
      .populate('watchers', '_id'),
    Bid.find({ auction: req.params.id })
      .populate('bidder', 'name')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  if (!auction) throw new ApiError(404, 'Auction not found');
  if (!auction.approved && req.user?.role !== 'admin' && auction.seller._id.toString() !== req.user?._id?.toString()) {
    throw new ApiError(404, 'Auction not found');
  }

  const auctionObj = auction.toObject();
  auctionObj.bidHistory = recentBids.map((b) => ({
    _id: b._id,
    bidderName: b.bidder?.name || 'Anonymous',
    amount: b.amount,
    timestamp: b.createdAt,
  }));

  return res.json(new ApiResponse(200, { auction: auctionObj }));
});

export const createAuction = asyncHandler(async (req, res) => {
  const {
    title, description, category, condition, startingPrice,
    bidIncrement, startTime, endTime, buyNowPrice, reservePrice, location,
  } = req.body;

  const images = req.files?.map((f) => `/uploads/${f.filename}`) || [];

  const auction = await Auction.create({
    title,
    description,
    category,
    condition,
    startingPrice: parseFloat(startingPrice),
    currentBid: parseFloat(startingPrice),
    bidIncrement: parseFloat(bidIncrement) || 1,
    startTime: startTime ? new Date(startTime) : new Date(),
    endTime: new Date(endTime),
    buyNowPrice: buyNowPrice ? parseFloat(buyNowPrice) : null,
    reservePrice: reservePrice ? parseFloat(reservePrice) : 0,
    location: location || '',
    images,
    seller: req.user._id,
    status: 'pending',
    approved: false,
  });

  return res.status(201).json(new ApiResponse(201, { auction }, 'Auction created and pending approval'));
});

export const updateAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found');

  const isOwner = auction.seller.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) throw new ApiError(403, 'Not authorized');
  if (isOwner && auction.status !== 'pending') {
    throw new ApiError(400, 'Cannot edit an active or ended auction');
  }

  const allowedFields = ['title', 'description', 'category', 'condition', 'location', 'buyNowPrice'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.files?.length > 0) {
    updates.images = req.files.map((f) => `/uploads/${f.filename}`);
  }

  const updated = await Auction.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  return res.json(new ApiResponse(200, { auction: updated }, 'Auction updated'));
});

export const deleteAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found');

  const isOwner = auction.seller.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) throw new ApiError(403, 'Not authorized');
  if (isOwner && !['pending', 'cancelled'].includes(auction.status)) {
    throw new ApiError(400, 'Cannot delete an active or ended auction');
  }

  await Bid.deleteMany({ auction: auction._id });
  await auction.deleteOne();

  return res.json(new ApiResponse(200, {}, 'Auction deleted'));
});

export const getMyAuctions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { seller: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [auctions, total] = await Promise.all([
    Auction.find(filter)
      .populate('highestBidder', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Auction.countDocuments(filter),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(auctions, total, page, limit)));
});

export const toggleWatch = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found');

  const userId = req.user._id;
  const isWatching = auction.watchers.some((w) => w.toString() === userId.toString());

  if (isWatching) {
    auction.watchers.pull(userId);
    await User.findByIdAndUpdate(userId, { $pull: { watchlist: auction._id } });
  } else {
    auction.watchers.push(userId);
    await User.findByIdAndUpdate(userId, { $addToSet: { watchlist: auction._id } });
  }

  await auction.save();

  return res.json(new ApiResponse(200, { watching: !isWatching }, isWatching ? 'Removed from watchlist' : 'Added to watchlist'));
});

export const buyNow = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id).populate('seller', 'name');
  if (!auction) throw new ApiError(404, 'Auction not found');
  if (!auction.buyNowPrice) throw new ApiError(400, 'This auction does not have a Buy Now option');
  if (auction.status !== 'active') throw new ApiError(400, 'Auction is not active');
  if (!auction.approved) throw new ApiError(400, 'Auction is not approved');
  if (auction.seller._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot buy your own auction');
  }

  const previousHighestBidder = auction.highestBidder;

  auction.highestBidder = req.user._id;
  auction.currentBid = auction.buyNowPrice;
  auction.bidCount += 1;
  auction.status = 'sold';

  await Bid.create({ auction: auction._id, bidder: req.user._id, amount: auction.buyNowPrice });
  await auction.save();

  const { emitAuctionEnd } = await import('../services/socket.service.js');
  const { notifyAuctionWon, notifyAuctionEnded } = await import('../services/notification.service.js');

  emitAuctionEnd(auction._id.toString(), { auctionId: auction._id, winner: req.user._id, amount: auction.buyNowPrice });
  await notifyAuctionWon(req.user._id, auction.title, auction.buyNowPrice, auction._id);
  await notifyAuctionEnded(auction.seller._id, auction.title, auction._id, true);

  return res.json(new ApiResponse(200, { auction }, 'Purchase successful!'));
});
