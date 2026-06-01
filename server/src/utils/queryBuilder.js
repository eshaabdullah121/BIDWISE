export const buildAuctionQuery = (queryParams) => {
  const filter = {};

  if (queryParams.category) filter.category = queryParams.category;
  if (queryParams.status) filter.status = queryParams.status;
  if (queryParams.featured === 'true') filter.featured = true;
  if (queryParams.condition) filter.condition = queryParams.condition;

  if (queryParams.minPrice || queryParams.maxPrice) {
    filter.currentBid = {};
    if (queryParams.minPrice) filter.currentBid.$gte = Number(queryParams.minPrice);
    if (queryParams.maxPrice) filter.currentBid.$lte = Number(queryParams.maxPrice);
  }

  if (queryParams.search) {
    filter.$or = [
      { title: { $regex: queryParams.search, $options: 'i' } },
      { description: { $regex: queryParams.search, $options: 'i' } },
    ];
  }

  return filter;
};

export const buildSortQuery = (sortParam) => {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    ending_soon: { endTime: 1 },
    price_asc: { currentBid: 1 },
    price_desc: { currentBid: -1 },
    most_bids: { bidCount: -1 },
    trending: { bidCount: -1, createdAt: -1 },
  };
  // Featured (admin-curated/authentic) listings always rank first within any sort
  return { featured: -1, ...(sortMap[sortParam] || { createdAt: -1 }) };
};
