const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Case = sequelize.define('Case', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  caseNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [5, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  incidentType: {
    type: DataTypes.ENUM(
      'phishing',
      'malware',
      'ddos',
      'data_breach',
      'unauthorized_access',
      'ransomware',
      'social_engineering',
      'insider_threat',
      'network_intrusion',
      'other'
    ),
    allowNull: false
  },
  severity: {
    type: DataTypes.ENUM('critical', 'high', 'medium', 'low'),
    allowNull: false,
    defaultValue: 'medium'
  },
  status: {
    type: DataTypes.ENUM(
      'open',
      'under_review',
      'investigating',
      'resolved',
      'closed'
    ),
    allowNull: false,
    defaultValue: 'open'
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  affectedSystems: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  incidentDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  reportedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  resolvedDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  closedDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  reporterId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  assignedToId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  priority: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
    validate: {
      min: 1,
      max: 5
    }
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  resolutionSummary: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  estimatedImpact: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    allowNull: true
  }
}, {
  tableName: 'cases',
  indexes: [
    {
      unique: true,
      fields: ['case_number']
    },
    {
      fields: ['status']
    },
    {
      fields: ['severity']
    },
    {
      fields: ['incident_type']
    },
    {
      fields: ['reporter_id']
    },
    {
      fields: ['assigned_to_id']
    },
    {
      fields: ['created_at']
    }
  ],
  hooks: {
    beforeCreate: async (caseInstance) => {
      // Generate unique case number
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      caseInstance.caseNumber = `CASE-${year}${month}-${random}`;
    },
    beforeUpdate: async (caseInstance) => {
      // Set resolved date when status changes to resolved
      if (caseInstance.changed('status') && caseInstance.status === 'resolved') {
        if (!caseInstance.resolvedDate) {
          caseInstance.resolvedDate = new Date();
        }
      }
      // Set closed date when status changes to closed
      if (caseInstance.changed('status') && caseInstance.status === 'closed') {
        if (!caseInstance.closedDate) {
          caseInstance.closedDate = new Date();
        }
      }
    }
  }
});

module.exports = Case;
