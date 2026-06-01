import { AdminLog } from '../models/AdminLog.model.js';

export const logAdminAction = async ({ adminId, action, targetType, targetId = null, details = {} }) => {
  await AdminLog.create({ admin: adminId, action, targetType, targetId, details });
};
