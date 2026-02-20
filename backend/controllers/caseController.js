const { Case, User, Evidence, CaseNote, CaseStatusHistory } = require('../models');
const { Op } = require('sequelize');
const { logAudit } = require('../utils/auditLogger');

class CaseController {
  // Create new case
  async createCase(req, res) {
    try {
      const {
        title,
        description,
        incidentType,
        severity,
        location,
        affectedSystems,
        incidentDate,
        estimatedImpact,
        tags
      } = req.body;

      const newCase = await Case.create({
        title,
        description,
        incidentType,
        severity,
        location,
        affectedSystems,
        incidentDate: incidentDate || new Date(),
        estimatedImpact,
        tags: tags || [],
        reporterId: req.user.id,
        status: 'open'
      });

      // Create initial status history
      await CaseStatusHistory.create({
        caseId: newCase.id,
        previousStatus: null,
        newStatus: 'open',
        changedById: req.user.id,
        reason: 'Case created'
      });

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'create',
        resource: 'case',
        resourceId: newCase.id,
        details: { caseNumber: newCase.caseNumber, title, incidentType },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      // Fetch complete case with reporter info
      const caseWithDetails = await Case.findByPk(newCase.id, {
        include: [
          { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email', 'department'] },
          { model: User, as: 'assignee', attributes: ['id', 'fullName', 'email', 'department'] }
        ]
      });

      res.status(201).json({
        success: true,
        message: 'Case created successfully',
        data: caseWithDetails
      });
    } catch (error) {
      console.error('Create case error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating case',
        error: error.message
      });
    }
  }

  // Get all cases with filtering and pagination
  async getAllCases(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        status,
        severity,
        incidentType,
        assignedToId,
        search,
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;
      const where = {};

      // Build filters based on user role
      if (req.user.role === 'reporter') {
        // Reporters can only see their own cases
        where.reporterId = req.user.id;
      } else if (req.user.role === 'investigator') {
        // Investigators can see cases assigned to them or unassigned cases
        where[Op.or] = [
          { assignedToId: req.user.id },
          { assignedToId: null }
        ];
      }
      // Admins can see all cases (no additional filter)

      // Apply additional filters
      if (status) where.status = status;
      if (severity) where.severity = severity;
      if (incidentType) where.incidentType = incidentType;
      if (assignedToId) where.assignedToId = assignedToId;

      // Search filter
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { caseNumber: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows: cases } = await Case.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sortBy, sortOrder]],
        include: [
          { 
            model: User, 
            as: 'reporter', 
            attributes: ['id', 'fullName', 'email', 'department'] 
          },
          { 
            model: User, 
            as: 'assignee', 
            attributes: ['id', 'fullName', 'email', 'department'] 
          },
          { 
            model: Evidence, 
            as: 'evidence', 
            attributes: ['id', 'fileName', 'fileType'] 
          }
        ]
      });

      res.json({
        success: true,
        data: {
          cases,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(count / limit),
            totalItems: count,
            itemsPerPage: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Get all cases error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching cases',
        error: error.message
      });
    }
  }

  // Get single case by ID
  async getCaseById(req, res) {
    try {
      const { id } = req.params;

      const caseData = await Case.findByPk(id, {
        include: [
          { 
            model: User, 
            as: 'reporter', 
            attributes: ['id', 'fullName', 'email', 'department', 'phone'] 
          },
          { 
            model: User, 
            as: 'assignee', 
            attributes: ['id', 'fullName', 'email', 'department', 'phone'] 
          },
          { 
            model: Evidence, 
            as: 'evidence',
            include: [
              { 
                model: User, 
                as: 'uploader', 
                attributes: ['id', 'fullName', 'email'] 
              }
            ]
          },
          {
            model: CaseNote,
            as: 'notes',
            include: [
              { 
                model: User, 
                as: 'author', 
                attributes: ['id', 'fullName', 'email', 'profileImage'] 
              }
            ],
            order: [['createdAt', 'DESC']]
          },
          {
            model: CaseStatusHistory,
            as: 'statusHistory',
            include: [
              { 
                model: User, 
                as: 'changedBy', 
                attributes: ['id', 'fullName', 'email'] 
              }
            ],
            order: [['createdAt', 'ASC']]
          }
        ]
      });

      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      // Check authorization
      if (req.user.role === 'reporter' && caseData.reporterId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to view this case'
        });
      }

      if (req.user.role === 'investigator' && 
          caseData.assignedToId !== req.user.id && 
          caseData.assignedToId !== null) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to view this case'
        });
      }

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'read',
        resource: 'case',
        resourceId: id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        data: caseData
      });
    } catch (error) {
      console.error('Get case by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching case',
        error: error.message
      });
    }
  }

  // Update case
  async updateCase(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const caseData = await Case.findByPk(id);

      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      // Check authorization
      if (req.user.role === 'reporter') {
        return res.status(403).json({
          success: false,
          message: 'Reporters cannot update cases'
        });
      }

      // Update allowed fields
      const allowedFields = [
        'title', 'description', 'severity', 'location', 
        'affectedSystems', 'estimatedImpact', 'tags', 'resolutionSummary'
      ];

      allowedFields.forEach(field => {
        if (updates[field] !== undefined) {
          caseData[field] = updates[field];
        }
      });

      await caseData.save();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'update',
        resource: 'case',
        resourceId: id,
        details: updates,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      // Fetch updated case with all details
      const updatedCase = await Case.findByPk(id, {
        include: [
          { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email'] },
          { model: User, as: 'assignee', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      res.json({
        success: true,
        message: 'Case updated successfully',
        data: updatedCase
      });
    } catch (error) {
      console.error('Update case error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating case',
        error: error.message
      });
    }
  }

  // Update case status
  async updateCaseStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, reason } = req.body;

      const caseData = await Case.findByPk(id);

      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      // Check authorization
      if (req.user.role === 'reporter') {
        return res.status(403).json({
          success: false,
          message: 'Reporters cannot update case status'
        });
      }

      // Validate status transition
      const validTransitions = {
        'open': ['under_review', 'closed'],
        'under_review': ['investigating', 'open', 'closed'],
        'investigating': ['resolved', 'under_review', 'closed'],
        'resolved': ['closed', 'investigating'],
        'closed': []
      };

      if (!validTransitions[caseData.status].includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from ${caseData.status} to ${status}`
        });
      }

      const previousStatus = caseData.status;
      caseData.status = status;
      await caseData.save();

      // Create status history record
      await CaseStatusHistory.create({
        caseId: id,
        previousStatus,
        newStatus: status,
        changedById: req.user.id,
        reason
      });

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'status_change',
        resource: 'case',
        resourceId: id,
        details: { from: previousStatus, to: status, reason },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'Case status updated successfully',
        data: caseData
      });
    } catch (error) {
      console.error('Update case status error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating case status',
        error: error.message
      });
    }
  }

  // Assign case to investigator
  async assignCase(req, res) {
    try {
      const { id } = req.params;
      const { assignedToId } = req.body;

      // Only admins can assign cases
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admins can assign cases'
        });
      }

      const caseData = await Case.findByPk(id);

      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      // Verify assignee exists and is an investigator
      const assignee = await User.findByPk(assignedToId);
      if (!assignee || (assignee.role !== 'investigator' && assignee.role !== 'admin')) {
        return res.status(400).json({
          success: false,
          message: 'Invalid assignee. Must be an investigator or admin.'
        });
      }

      const previousAssigneeId = caseData.assignedToId;
      caseData.assignedToId = assignedToId;
      await caseData.save();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'assignment',
        resource: 'case',
        resourceId: id,
        details: { 
          previousAssigneeId, 
          newAssigneeId: assignedToId,
          assigneeName: assignee.fullName
        },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      // Fetch updated case
      const updatedCase = await Case.findByPk(id, {
        include: [
          { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email'] },
          { model: User, as: 'assignee', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      res.json({
        success: true,
        message: 'Case assigned successfully',
        data: updatedCase
      });
    } catch (error) {
      console.error('Assign case error:', error);
      res.status(500).json({
        success: false,
        message: 'Error assigning case',
        error: error.message
      });
    }
  }

  // Delete case (admin only)
  async deleteCase(req, res) {
    try {
      const { id } = req.params;

      // Only admins can delete cases
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admins can delete cases'
        });
      }

      const caseData = await Case.findByPk(id);

      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      await caseData.destroy();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'delete',
        resource: 'case',
        resourceId: id,
        details: { caseNumber: caseData.caseNumber },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'Case deleted successfully'
      });
    } catch (error) {
      console.error('Delete case error:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting case',
        error: error.message
      });
    }
  }

  // Add note to case
  async addCaseNote(req, res) {
    try {
      const { id } = req.params;
      const { content, noteType, isPrivate, mentions } = req.body;

      const caseData = await Case.findByPk(id);

      if (!caseData) {
        return res.status(404).json({
          success: false,
          message: 'Case not found'
        });
      }

      // Check authorization
      if (req.user.role === 'reporter' && caseData.reporterId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to add notes to this case'
        });
      }

      const note = await CaseNote.create({
        caseId: id,
        userId: req.user.id,
        content,
        noteType: noteType || 'comment',
        isPrivate: isPrivate || false,
        mentions: mentions || []
      });

      // Fetch note with author details
      const noteWithAuthor = await CaseNote.findByPk(note.id, {
        include: [
          { 
            model: User, 
            as: 'author', 
            attributes: ['id', 'fullName', 'email', 'profileImage'] 
          }
        ]
      });

      res.status(201).json({
        success: true,
        message: 'Note added successfully',
        data: noteWithAuthor
      });
    } catch (error) {
      console.error('Add case note error:', error);
      res.status(500).json({
        success: false,
        message: 'Error adding note',
        error: error.message
      });
    }
  }
}

module.exports = new CaseController();
