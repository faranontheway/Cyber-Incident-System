const { Evidence, Case, User } = require('../models');
const { logAudit } = require('../utils/auditLogger');
const path = require('path');
const fs = require('fs').promises;

class EvidenceController {
  // Upload evidence to a case
  async uploadEvidence(req, res) {
    try {
      const { caseId } = req.params;
      const { description, tags, fileType } = req.body;

      // Check if case exists
      const caseData = await Case.findByPk(caseId);
      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      // Create evidence record
      const evidence = await Evidence.create({
        caseId,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        fileType: fileType || this.determineFileType(req.file.mimetype),
        description,
        tags: tags ? JSON.parse(tags) : [],
        uploadedById: req.user.id
      });

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'upload',
        resource: 'evidence',
        resourceId: evidence.id,
        details: { 
          caseId, 
          fileName: req.file.originalname,
          fileSize: req.file.size
        },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      // Fetch evidence with uploader details
      const evidenceWithDetails = await Evidence.findByPk(evidence.id, {
        include: [
          { 
            model: User, 
            as: 'uploader', 
            attributes: ['id', 'fullName', 'email'] 
          }
        ]
      });

      res.status(201).json({
        success: true,
        message: 'Evidence uploaded successfully',
        data: evidenceWithDetails
      });
    } catch (error) {
      console.error('Upload evidence error:', error);
      res.status(500).json({
        success: false,
        message: 'Error uploading evidence',
        error: error.message
      });
    }
  }

  // Get all evidence for a case
  async getCaseEvidence(req, res) {
    try {
      const { caseId } = req.params;

      // Check if case exists
      const caseData = await Case.findByPk(caseId);
      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      const evidence = await Evidence.findAll({
        where: { caseId },
        include: [
          { 
            model: User, 
            as: 'uploader', 
            attributes: ['id', 'fullName', 'email'] 
          },
          { 
            model: User, 
            as: 'verifier', 
            attributes: ['id', 'fullName', 'email'] 
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json({
        success: true,
        data: evidence
      });
    } catch (error) {
      console.error('Get case evidence error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching evidence',
        error: error.message
      });
    }
  }

  // Download evidence file
  async downloadEvidence(req, res) {
    try {
      const { id } = req.params;

      const evidence = await Evidence.findByPk(id);

      if (!evidence) {
        return res.status(404).json({
          success: false,
          message: 'Evidence not found'
        });
      }

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'download',
        resource: 'evidence',
        resourceId: id,
        details: { fileName: evidence.originalName },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      // Send file
      res.download(evidence.filePath, evidence.originalName);
    } catch (error) {
      console.error('Download evidence error:', error);
      res.status(500).json({
        success: false,
        message: 'Error downloading evidence',
        error: error.message
      });
    }
  }

  // Delete evidence
  async deleteEvidence(req, res) {
    try {
      const { id } = req.params;

      const evidence = await Evidence.findByPk(id, {
        include: [{ model: Case, as: 'case' }]
      });

      if (!evidence) {
        return res.status(404).json({
          success: false,
          message: 'Evidence not found'
        });
      }

      // Check authorization
      if (req.user.role === 'reporter' && evidence.uploadedById !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete evidence you uploaded'
        });
      }

      // Delete file from filesystem
      try {
        await fs.unlink(evidence.filePath);
      } catch (fileError) {
        console.error('Error deleting file:', fileError);
      }

      // Delete database record
      await evidence.destroy();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'delete',
        resource: 'evidence',
        resourceId: id,
        details: { fileName: evidence.originalName, caseId: evidence.caseId },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'Evidence deleted successfully'
      });
    } catch (error) {
      console.error('Delete evidence error:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting evidence',
        error: error.message
      });
    }
  }

  // Verify evidence (investigator/admin only)
  async verifyEvidence(req, res) {
    try {
      const { id } = req.params;

      if (req.user.role === 'reporter') {
        return res.status(403).json({
          success: false,
          message: 'Only investigators and admins can verify evidence'
        });
      }

      const evidence = await Evidence.findByPk(id);

      if (!evidence) {
        return res.status(404).json({
          success: false,
          message: 'Evidence not found'
        });
      }

      evidence.isVerified = true;
      evidence.verifiedById = req.user.id;
      evidence.verifiedAt = new Date();
      await evidence.save();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'update',
        resource: 'evidence',
        resourceId: id,
        details: { action: 'verify' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      const evidenceWithDetails = await Evidence.findByPk(id, {
        include: [
          { model: User, as: 'uploader', attributes: ['id', 'fullName', 'email'] },
          { model: User, as: 'verifier', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      res.json({
        success: true,
        message: 'Evidence verified successfully',
        data: evidenceWithDetails
      });
    } catch (error) {
      console.error('Verify evidence error:', error);
      res.status(500).json({
        success: false,
        message: 'Error verifying evidence',
        error: error.message
      });
    }
  }

  // Helper method to determine file type
  determineFileType(mimeType) {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.includes('pdf') || mimeType.includes('document') || 
        mimeType.includes('word') || mimeType.includes('text')) return 'document';
    if (mimeType.includes('log') || mimeType === 'text/plain') return 'log';
    return 'other';
  }
}

module.exports = new EvidenceController();
