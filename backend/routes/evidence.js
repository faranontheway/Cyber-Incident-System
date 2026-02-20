const express = require('express');
const router = express.Router();
const evidenceController = require('../controllers/evidenceController');
const authMiddleware = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');

// Routes
router.post('/:caseId', authMiddleware, upload.single('file'), handleMulterError, evidenceController.uploadEvidence);
router.get('/:caseId', authMiddleware, evidenceController.getCaseEvidence);
router.get('/download/:id', authMiddleware, evidenceController.downloadEvidence);
router.delete('/:id', authMiddleware, evidenceController.deleteEvidence);
router.patch('/:id/verify', authMiddleware, evidenceController.verifyEvidence);

module.exports = router;
