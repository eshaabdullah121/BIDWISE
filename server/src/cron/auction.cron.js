import cron from 'node-cron';
import { Auction } from '../models/Auction.model.js';
import { emitAuctionEnd } from '../services/socket.service.js';
import { notifyAuctionWon, notifyAuctionEnded } from '../services/notification.service.js';
import logger from '../utils/logger.js';

const processExpiredAuctions = async () => {
  try {
    const expiredAuctions = await Auction.find({
      status: 'active',
      approved: true,
      endTime: { $lte: new Date() },
    }).populate('seller', '_id name');

    if (expiredAuctions.length === 0) return;

    logger.info(`Processing ${expiredAuctions.length} expired auction(s)`);

    for (const auction of expiredAuctions) {
      const sold = !!auction.highestBidder;
      auction.status = sold ? 'sold' : 'ended';
      await auction.save();

      emitAuctionEnd(auction._id.toString(), {
        auctionId: auction._id,
        winner: auction.highestBidder,
        finalBid: auction.currentBid,
        sold,
      });

      if (sold) {
        await notifyAuctionWon(auction.highestBidder, auction.title, auction.currentBid, auction._id);
      }

      await notifyAuctionEnded(auction.seller._id, auction.title, auction._id, sold);

      logger.info(`Auction ended: "${auction.title}" | status: ${auction.status}`);
    }
  } catch (err) {
    logger.error(`Cron error (processExpiredAuctions): ${err.message}`);
  }
};

const activatePendingAuctions = async () => {
  try {
    const result = await Auction.updateMany(
      {
        status: 'pending',
        approved: true,
        startTime: { $lte: new Date() },
        endTime: { $gt: new Date() },
      },
      { $set: { status: 'active' } }
    );
    if (result.modifiedCount > 0) {
      logger.info(`Activated ${result.modifiedCount} pending auction(s)`);
    }
  } catch (err) {
    logger.error(`Cron error (activatePendingAuctions): ${err.message}`);
  }
};

export const startAuctionCron = () => {
  cron.schedule('* * * * *', async () => {
    await activatePendingAuctions();
    await processExpiredAuctions();
  });

  logger.info('Auction cron job started (runs every minute)');
};
