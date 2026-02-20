const { AuditLog } = require('../models');

/**
 * Log audit trail for system activities
 * @param {Object} logData - Audit log data
 * @returns {Promise} Audit log record
 */
const logAudit = async (logData) => {
  try {
    const {
      userId,
      action,
      resource,
      resourceId,
      details,
      ipAddress,
      userAgent,
      status = 'success',
      errorMessage
    } = logData;

    const auditLog = await AuditLog.create({
      userId,
      action,
      resource,
      resourceId,
      details,
      ipAddress,
      userAgent,
      status,
      errorMessage
    });

    return auditLog;
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw error to prevent disrupting the main flow
    return null;
  }
};

/**
 * Get audit logs with filtering
 * @param {Object} filters - Filter criteria
 * @returns {Promise} Array of audit logs
 */
const getAuditLogs = async (filters = {}) => {
  try {
    const {
      userId,
      action,
      resource,
      startDate,
      endDate,
      limit = 100,
      offset = 0
    } = filters;

    const where = {};

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (resource) where.resource = resource;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = startDate;
      if (endDate) where.createdAt[Op.lte] = endDate;
    }

    const logs = await AuditLog.findAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'fullName', 'email', 'role']
        }
      ]
    });

    return logs;
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    throw error;
  }
};

module.exports = { logAudit, getAuditLogs };
