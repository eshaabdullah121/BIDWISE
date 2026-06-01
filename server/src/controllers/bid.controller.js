import { Bid } from '../models/Bid.model.js';
import { Auction } from '../models/Auction.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { emitBidUpdate } from '../services/socket.service.js';
import { notifyOutbid, notifyBidReceived } from '../services/notification.service.js';
import { getPagination, buildPaginatedResponse } from '../utils/pagination.js';

export const placeBid = asyncHandler(async (req, res) => {
  const { auctionId } = req.params;
  const { amount } = req.body;
  const bidderId = req.user._id;

  const auction = await Auction.findById(auctionId).populate('seller', 'name _id');
  if (!auction) throw new ApiError(404, 'Auction not found');
  if (!auction.approved) throw new ApiError(400, 'Auction is not approved');
  if (auction.status !== 'active') throw new ApiError(400, 'Auction is not active');
  if (new Date() > auction.endTime) throw new ApiError(400, 'Auction has ended');
  if (auction.seller._id.toString() === bidderId.toString()) {
    throw new ApiError(400, 'You cannot bid on your own auction');
  }

  const minBid = auction.currentBid + auction.bidIncrement;
  if (amount < minBid) {
    throw new ApiError(400, `Bid must be at least $${minBid.toFixed(2)} (current bid + increment)`);
  }

  const previousHighestBidder = auction.highestBidder;
  const previousHighestAmount = auction.currentBid;

  auction.currentBid = amount;
  auction.highestBidder = bidderId;
  auction.bidCount += 1;
  await auction.save();

  const bid = await Bid.create({ auction: auctionId, bidder: bidderId, amount });

  const populatedBid = await Bid.findById(bid._id).populate('bidder', 'name avatar');

  emitBidUpdate(auctionId, {
    auctionId,
    currentBid: amount,
    bidCount: auction.bidCount,
    highestBidder: { _id: req.user._id, name: req.user.name },
    bid: populatedBid,
  });

  if (previousHighestBidder && previousHighestBidder.toString() !== bidderId.toString()) {
    await notifyOutbid(previousHighestBidder, auction.title, auctionId);
  }

  await notifyBidReceived(auction.seller._id, req.user.name, amount, auction.title, auctionId);

  return res.status(201).json(new ApiResponse(201, { bid: populatedBid, currentBid: amount, bidCount: auction.bidCount }, 'Bid placed successfully'));
});

export const getBidHistory = asyncHandler(async (req, res) => {
  const { auctionId } = req.params;
  const { page, limit, skip } = getPagination(req.query);

  const auction = await Auction.findById(auctionId);
  if (!auction) throw new ApiError(404, 'Auction not found');

  const [bids, total] = await Promise.all([
    Bid.find({ auction: auctionId })
      .populate('bidder', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Bid.countDocuments({ auction: auctionId }),
  ]);

  return res.json(new ApiResponse(200, buildPaginatedResponse(bids, total, page, limit)));
});
