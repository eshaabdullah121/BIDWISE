import { Auction } from '../models/Auction.model.js';
import { User } from '../models/User.model.js';
import logger from '../utils/logger.js';

const DEMO_AUCTIONS = [
  {
    title: 'Apple MacBook Pro 14" M3 Pro — Space Black',
    category: 'electronics',
    condition: 'new',
    description: 'Barely used MacBook Pro with M3 Pro chip, 18GB RAM, 512GB SSD. Comes with original box, 140W USB-C charger, and all accessories. No scratches, runs perfectly.',
    startingPrice: 1200,
    bidIncrement: 50,
    buyNowPrice: 2499,
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700&q=80'],
    endTime: new Date(Date.now() + 2.5 * 60 * 60 * 1000),
  },
  {
    title: 'Sony WH-1000XM5 Noise-Cancelling Headphones',
    category: 'electronics',
    condition: 'used',
    description: 'Sony WH-1000XM5 in Midnight Black. Used for 2 months. Best-in-class noise cancellation. Original case, cable, and box included.',
    startingPrice: 150,
    bidIncrement: 10,
    buyNowPrice: 349,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80'],
    endTime: new Date(Date.now() + 1 * 60 * 60 * 1000),
  },
  {
    title: 'Mid-Century Modern Walnut Dining Table — Seats 6',
    category: 'furniture',
    condition: 'used',
    description: 'Beautiful solid walnut dining table in mid-century modern style. Seats 6 comfortably. Minor surface wear consistent with age but structurally perfect.',
    startingPrice: 200,
    bidIncrement: 25,
    buyNowPrice: 899,
    images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700&q=80'],
    endTime: new Date(Date.now() + 5 * 60 * 60 * 1000),
  },
  {
    title: 'Vintage Rolex Submariner Ref. 5513 — 1985',
    category: 'collectibles',
    condition: 'used',
    description: 'Authentic vintage Rolex Submariner Ref. 5513 from 1985. Certificate of authenticity and independent appraisal included. Stunning original patina.',
    startingPrice: 6000,
    bidIncrement: 200,
    buyNowPrice: null,
    images: ['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=700&q=80'],
    endTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
  },
  {
    title: 'Samsung 65" Neo QLED 4K Smart TV — QN90C',
    category: 'electronics',
    condition: 'used',
    description: '65" Samsung Neo QLED 4K Smart TV (2023). Mini LED backlight, Dolby Atmos, 120Hz. All cables, remote, and original box included.',
    startingPrice: 500,
    bidIncrement: 25,
    buyNowPrice: 1299,
    images: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=700&q=80'],
    endTime: new Date(Date.now() + 1.5 * 60 * 60 * 1000),
  },
  {
    title: 'Full-Grain Leather Sofa & Loveseat — Cognac Brown',
    category: 'furniture',
    condition: 'new',
    description: 'Premium full-grain leather sofa (3-seat) + loveseat set. Barely 6 months old. Rich cognac color with no wear. Selling due to relocation.',
    startingPrice: 800,
    bidIncrement: 50,
    buyNowPrice: 2500,
    images: ['https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=700&q=80'],
    endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    title: 'KitchenAid Pro 600 Stand Mixer — Empire Red',
    category: 'home',
    condition: 'new',
    description: 'KitchenAid Pro 600 Series 6-Qt Stand Mixer in Empire Red. Used twice. All original attachments included.',
    startingPrice: 180,
    bidIncrement: 10,
    buyNowPrice: 449,
    images: ['https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=700&q=80'],
    endTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
  },
  {
    title: 'Authentic Persian Handwoven Wool Area Rug 8×10',
    category: 'home',
    condition: 'used',
    description: 'Authentic hand-knotted Persian wool rug, 8×10 ft. Rich jewel tones with intricate floral medallion pattern. Professionally cleaned.',
    startingPrice: 400,
    bidIncrement: 25,
    buyNowPrice: 1200,
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=700&q=80'],
    endTime: new Date(Date.now() + 12 * 60 * 60 * 1000),
  },
];

export const seedDemoData = async () => {
  try {
    await Auction.deleteMany({ slug: null });
    const count = await Auction.countDocuments();
    if (count > 0) return;

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) return;

    const now = new Date();
    let created = 0;
    for (const a of DEMO_AUCTIONS) {
      const auction = new Auction({
        ...a,
        seller: admin._id,
        startTime: now,
        status: 'active',
        approved: true,
      });
      await auction.save();
      created++;
    }
    logger.info(`Seeded ${created} demo auctions`);
  } catch (err) {
    logger.error(`Failed to seed demo data: ${err.message}`);
  }
};
