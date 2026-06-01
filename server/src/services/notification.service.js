import { Notification } from '../models/Notification.model.js';
import { emitToUser } from './socket.service.js';

export const createNotification = async ({ userId, title, message, type = 'system', link = '' }) => {
  const notification = await Notification.create({ user: userId, title, message, type, link });

  emitToUser(userId, 'notification', {
    _id: notification._id,
    title,
    message,
    type,
    link,
    read: false,
    createdAt: notification.createdAt,
  });

  return notification;
};

export const notifyOutbid = async (userId, auctionTitle, auctionId) => {
  return createNotification({
    userId,
    title: 'You have been outbid!',
    message: `Someone placed a higher bid on "${auctionTitle}". Bid again to stay in the lead.`,
    type: 'outbid',
    link: `/listing/${auctionId}`,
  });
};

export const notifyBidReceived = async (userId, bidderName, amount, auctionTitle, auctionId) => {
  return createNotification({
    userId,
    title: 'New bid on your auction',
    message: `${bidderName} placed a bid of $${amount.toFixed(2)} on "${auctionTitle}".`,
    type: 'bid',
    link: `/listing/${auctionId}`,
  });
};

export const notifyAuctionWon = async (userId, auctionTitle, amount, auctionId) => {
  return createNotification({
    userId,
    title: 'Congratulations! You won!',
    message: `You won the auction "${auctionTitle}" with a bid of $${amount.toFixed(2)}.`,
    type: 'auction_won',
    link: `/listing/${auctionId}`,
  });
};

export const notifyAuctionEnded = async (userId, auctionTitle, auctionId, sold = false) => {
  return createNotification({
    userId,
    title: sold ? 'Your auction sold!' : 'Your auction ended',
    message: sold
      ? `Your auction "${auctionTitle}" has ended and was sold.`
      : `Your auction "${auctionTitle}" has ended with no winning bidder.`,
    type: 'auction_ended',
    link: `/listing/${auctionId}`,
  });
};

export const notifyAuctionApproved = async (userId, auctionTitle, auctionId) => {
  return createNotification({
    userId,
    title: 'Auction Approved',
    message: `Your auction "${auctionTitle}" has been approved and is now live.`,
    type: 'auction_approved',
    link: `/listing/${auctionId}`,
  });
};

export const notifyAuctionRejected = async (userId, auctionTitle, reason) => {
  return createNotification({
    userId,
    title: 'Auction Rejected',
    message: `Your auction "${auctionTitle}" was rejected. Reason: ${reason}`,
    type: 'auction_rejected',
  });
};
