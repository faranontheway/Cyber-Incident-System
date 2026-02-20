const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  action: {
    type: DataTypes.ENUM(
      'create',
      'read',
      'update',
      'delete',
      'login',
      'logout',
      'status_change',
      'assignment',
      'upload',
      'download',
      'export'
    ),
    allowNull: false
  },
  resource: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Type of resource (case, user, evidence, etc.)'
  },
  resourceId: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: 'ID of the affected resource'
  },
  details: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Additional details about the action'
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('success', 'failure'),
    allowNull: false,
    defaultValue: 'success'
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['action']
    },
    {
      fields: ['resource']
    },
    {
      fields: ['resource_id']
    },
    {
      fields: ['created_at']
    },
    {
      fields: ['ip_address']
    }
  ]
});

module.exports = AuditLog;
