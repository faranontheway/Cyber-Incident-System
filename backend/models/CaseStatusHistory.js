const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CaseStatusHistory = sequelize.define('CaseStatusHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  caseId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'cases',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  previousStatus: {
    type: DataTypes.ENUM(
      'open',
      'under_review',
      'investigating',
      'resolved',
      'closed'
    ),
    allowNull: true
  },
  newStatus: {
    type: DataTypes.ENUM(
      'open',
      'under_review',
      'investigating',
      'resolved',
      'closed'
    ),
    allowNull: false
  },
  changedById: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  durationInPreviousStatus: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Duration in minutes in the previous status'
  }
}, {
  tableName: 'case_status_history',
  indexes: [
    {
      fields: ['case_id']
    },
    {
      fields: ['new_status']
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = CaseStatusHistory;
