const { sequelize } = require('../config/database');
const User = require('./User');
const Case = require('./Case');
const Evidence = require('./Evidence');
const CaseNote = require('./CaseNote');
const AuditLog = require('./AuditLog');
const CaseStatusHistory = require('./CaseStatusHistory');

// Define relationships

// User - Case relationships
User.hasMany(Case, { 
  foreignKey: 'reporterId', 
  as: 'reportedCases' 
});
Case.belongsTo(User, { 
  foreignKey: 'reporterId', 
  as: 'reporter' 
});

User.hasMany(Case, { 
  foreignKey: 'assignedToId', 
  as: 'assignedCases' 
});
Case.belongsTo(User, { 
  foreignKey: 'assignedToId', 
  as: 'assignee' 
});

// Case - Evidence relationships
Case.hasMany(Evidence, { 
  foreignKey: 'caseId', 
  as: 'evidence' 
});
Evidence.belongsTo(Case, { 
  foreignKey: 'caseId', 
  as: 'case' 
});

// User - Evidence relationships
User.hasMany(Evidence, { 
  foreignKey: 'uploadedById', 
  as: 'uploadedEvidence' 
});
Evidence.belongsTo(User, { 
  foreignKey: 'uploadedById', 
  as: 'uploader' 
});

User.hasMany(Evidence, { 
  foreignKey: 'verifiedById', 
  as: 'verifiedEvidence' 
});
Evidence.belongsTo(User, { 
  foreignKey: 'verifiedById', 
  as: 'verifier' 
});

// Case - CaseNote relationships
Case.hasMany(CaseNote, { 
  foreignKey: 'caseId', 
  as: 'notes' 
});
CaseNote.belongsTo(Case, { 
  foreignKey: 'caseId', 
  as: 'case' 
});

// User - CaseNote relationships
User.hasMany(CaseNote, { 
  foreignKey: 'userId', 
  as: 'notes' 
});
CaseNote.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'author' 
});

// User - AuditLog relationships
User.hasMany(AuditLog, { 
  foreignKey: 'userId', 
  as: 'auditLogs' 
});
AuditLog.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

// Case - CaseStatusHistory relationships
Case.hasMany(CaseStatusHistory, { 
  foreignKey: 'caseId', 
  as: 'statusHistory' 
});
CaseStatusHistory.belongsTo(Case, { 
  foreignKey: 'caseId', 
  as: 'case' 
});

// User - CaseStatusHistory relationships
User.hasMany(CaseStatusHistory, { 
  foreignKey: 'changedById', 
  as: 'statusChanges' 
});
CaseStatusHistory.belongsTo(User, { 
  foreignKey: 'changedById', 
  as: 'changedBy' 
});

// Sync all models
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    console.log('✓ Database models synchronized successfully.');
  } catch (error) {
    console.error('✗ Error synchronizing database models:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  syncDatabase,
  User,
  Case,
  Evidence,
  CaseNote,
  AuditLog,
  CaseStatusHistory
};
