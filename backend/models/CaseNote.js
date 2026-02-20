const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CaseNote = sequelize.define('CaseNote', {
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
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  noteType: {
    type: DataTypes.ENUM('comment', 'investigation', 'system', 'resolution'),
    allowNull: false,
    defaultValue: 'comment'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  isPrivate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Private notes visible only to investigators and admins'
  },
  mentions: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: [],
    comment: 'User IDs mentioned in the note'
  },
  editedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'case_notes',
  indexes: [
    {
      fields: ['case_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['note_type']
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = CaseNote;
