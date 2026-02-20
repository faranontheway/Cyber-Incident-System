const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

// Validation rules
const updateUserValidation = [
  body('fullName').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(['reporter', 'investigator', 'admin']),
  body('department').optional().trim(),
  body('phone').optional().trim(),
  body('isActive').optional().isBoolean()
];

// Routes
router.get('/', authMiddleware, authorize('admin'), userController.getAllUsers);
router.get('/investigators', authMiddleware, userController.getInvestigators);
router.get('/:id', authMiddleware, userController.getUserById);
router.put('/:id', authMiddleware, authorize('admin'), updateUserValidation, validate, userController.updateUser);
router.delete('/:id', authMiddleware, authorize('admin'), userController.deleteUser);

module.exports = router;
