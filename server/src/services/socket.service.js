let _io = null;

export const initSocketService = (io) => {
  _io = io;
};

export const getIO = () => _io;

export const emitToRoom = (room, event, data) => {
  if (_io) _io.to(room).emit(event, data);
};

export const emitToUser = (userId, event, data) => {
  if (_io) _io.to(`user:${userId.toString()}`).emit(event, data);
};

export const emitBidUpdate = (auctionId, payload) => {
  emitToRoom(`auction:${auctionId}`, 'bid_update', payload);
};

export const emitAuctionEnd = (auctionId, payload) => {
  emitToRoom(`auction:${auctionId}`, 'auction_end', payload);
};
