import { User } from '../models/User.model.js';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

export const seedDefaultAdmin = async () => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) return;

    await User.create({
      name: env.DEFAULT_ADMIN_NAME,
      email: env.DEFAULT_ADMIN_EMAIL,
      password: env.DEFAULT_ADMIN_PASSWORD,
      role: 'admin',
      activeRole: 'admin',
    });

    logger.info(`Default admin created: ${env.DEFAULT_ADMIN_EMAIL}`);
  } catch (err) {
    logger.error(`Failed to seed default admin: ${err.message}`);
  }
};
