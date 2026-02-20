const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const caseController = require('../controllers/caseController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

// Validation rules
const createCaseValidation = [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('incidentType').isIn([
    'phishing', 'malware', 'ddos', 'data_breach', 'unauthorized_access',
    'ransomware', 'social_engineering', 'insider_threat', 'network_intrusion', 'other'
  ]).withMessage('Invalid incident type'),
  body('severity').isIn(['critical', 'high', 'medium', 'low']).withMessage('Invalid severity level'),
  body('location').optional().trim(),
  body('affectedSystems').optional().trim(),
  body('incidentDate').optional().isISO8601().withMessage('Invalid incident date'),
  body('estimatedImpact').optional().isIn(['low', 'medium', 'high', 'critical']),
  body('tags').optional().isArray()
];

const updateCaseValidation = [
  body('title').optional().trim().isLength({ min: 5, max: 200 }),
  body('description').optional().trim().notEmpty(),
  body('severity').optional().isIn(['critical', 'high', 'medium', 'low']),
  body('location').optional().trim(),
  body('affectedSystems').optional().trim(),
  body('estimatedImpact').optional().isIn(['low', 'medium', 'high', 'critical']),
  body('tags').optional().isArray(),
  body('resolutionSummary').optional().trim()
];

const updateStatusValidation = [
  body('status').isIn(['open', 'under_review', 'investigating', 'resolved', 'closed']).withMessage('Invalid status'),
  body('reason').optional().trim()
];

const assignCaseValidation = [
  body('assignedToId').isUUID().withMessage('Invalid user ID')
];

const addNoteValidation = [
  body('content').trim().notEmpty().withMessage('Note content is required'),
  body('noteType').optional().isIn(['comment', 'investigation', 'system', 'resolution']),
  body('isPrivate').optional().isBoolean(),
  body('mentions').optional().isArray()
];

// Routes
router.post('/', authMiddleware, createCaseValidation, validate, caseController.createCase);
router.get('/', authMiddleware, caseController.getAllCases);
router.get('/:id', authMiddleware, caseController.getCaseById);
router.put('/:id', authMiddleware, authorize('investigator', 'admin'), updateCaseValidation, validate, caseController.updateCase);
router.patch('/:id/status', authMiddleware, authorize('investigator', 'admin'), updateStatusValidation, validate, caseController.updateCaseStatus);
router.patch('/:id/assign', authMiddleware, authorize('admin'), assignCaseValidation, validate, caseController.assignCase);
router.delete('/:id', authMiddleware, authorize('admin'), caseController.deleteCase);
router.post('/:id/notes', authMiddleware, addNoteValidation, validate, caseController.addCaseNote);

module.exports = router;
