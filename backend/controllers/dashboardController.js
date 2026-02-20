const { Case, User, Evidence, CaseStatusHistory } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

class DashboardController {
  // Get dashboard statistics
  async getStatistics(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      // Build where clause based on role
      let caseWhere = {};
      if (userRole === 'reporter') {
        caseWhere.reporterId = userId;
      } else if (userRole === 'investigator') {
        caseWhere[Op.or] = [
          { assignedToId: userId },
          { assignedToId: null }
        ];
      }

      // Total cases
      const totalCases = await Case.count({ where: caseWhere });

      // Cases by status
      const casesByStatus = await Case.findAll({
        where: caseWhere,
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });

      // Cases by severity
      const casesBySeverity = await Case.findAll({
        where: caseWhere,
        attributes: [
          'severity',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['severity'],
        raw: true
      });

      // Cases by incident type
      const casesByType = await Case.findAll({
        where: caseWhere,
        attributes: [
          'incident_type',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['incident_type'],
        raw: true
      });

      // Recent cases
      const recentCases = await Case.findAll({
        where: caseWhere,
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [
          { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email'] },
          { model: User, as: 'assignee', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      // Calculate resolution times for resolved cases
      const resolvedCases = await Case.findAll({
        where: {
          ...caseWhere,
          status: 'resolved',
          resolvedDate: { [Op.ne]: null }
        },
        attributes: [
          'id',
          'reportedDate',
          'resolvedDate',
          [
            sequelize.literal(
              "EXTRACT(EPOCH FROM (resolved_date - reported_date)) / 3600"
            ),
            'resolutionTimeHours'
          ]
        ],
        raw: true
      });

      const avgResolutionTime = resolvedCases.length > 0
        ? resolvedCases.reduce((sum, c) => sum + parseFloat(c.resolutionTimeHours), 0) / resolvedCases.length
        : 0;

      // Cases created this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const casesThisMonth = await Case.count({
        where: {
          ...caseWhere,
          createdAt: { [Op.gte]: startOfMonth }
        }
      });

      // Cases created today
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const casesToday = await Case.count({
        where: {
          ...caseWhere,
          createdAt: { [Op.gte]: startOfDay }
        }
      });

      // My assigned cases (for investigators)
      let myAssignedCases = 0;
      if (userRole === 'investigator') {
        myAssignedCases = await Case.count({
          where: { assignedToId: userId }
        });
      }

      res.json({
        success: true,
        data: {
          overview: {
            totalCases,
            casesToday,
            casesThisMonth,
            myAssignedCases,
            avgResolutionTimeHours: Math.round(avgResolutionTime * 100) / 100
          },
          casesByStatus: this.formatCountData(casesByStatus, 'status'),
          casesBySeverity: this.formatCountData(casesBySeverity, 'severity'),
          casesByType: this.formatCountData(casesByType, 'incident_type'),
          recentCases
        }
      });
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching statistics',
        error: error.message
      });
    }
  }

  // Get analytics data
  async getAnalytics(req, res) {
    try {
      const { timeRange = '30' } = req.query; // days
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(timeRange));

      const userRole = req.user.role;
      let caseWhere = { createdAt: { [Op.gte]: daysAgo } };

      if (userRole === 'reporter') {
        caseWhere.reporterId = req.user.id;
      } else if (userRole === 'investigator') {
        caseWhere[Op.or] = [
          { assignedToId: req.user.id },
          { assignedToId: null }
        ];
      }

      // Cases created over time
      const casesOverTime = await Case.findAll({
        where: caseWhere,
        attributes: [
          [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: [sequelize.fn('DATE', sequelize.col('created_at'))],
        order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
        raw: true
      });

      // Status change trends
      const statusChanges = await CaseStatusHistory.findAll({
        where: { createdAt: { [Op.gte]: daysAgo } },
        attributes: [
          [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
          'new_status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: [
          sequelize.fn('DATE', sequelize.col('created_at')),
          'new_status'
        ],
        order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
        raw: true
      });

      // Investigator performance (admin only)
      let investigatorPerformance = null;
      if (userRole === 'admin') {
        investigatorPerformance = await Case.findAll({
          where: {
            assignedToId: { [Op.ne]: null },
            status: 'resolved'
          },
          attributes: [
            'assigned_to_id',
            [sequelize.fn('COUNT', sequelize.col('Case.id')), 'totalResolved'],
            [
              sequelize.fn(
                'AVG',
                sequelize.literal(
                  "EXTRACT(EPOCH FROM (resolved_date - reported_date)) / 3600"
                )
              ),
              'avgResolutionTime'
            ]
          ],
          include: [
            {
              model: User,
              as: 'assignee',
              attributes: ['id', 'fullName', 'email']
            }
          ],
          group: ['assigned_to_id', 'assignee.id'],
          raw: true
        });
      }

      res.json({
        success: true,
        data: {
          casesOverTime,
          statusChanges,
          investigatorPerformance,
          timeRange: parseInt(timeRange)
        }
      });
    } catch (error) {
      console.error('Get analytics error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching analytics',
        error: error.message
      });
    }
  }

  // Helper method to format count data
  formatCountData(data, field) {
    return data.reduce((acc, item) => {
      acc[item[field]] = parseInt(item.count);
      return acc;
    }, {});
  }
}

module.exports = new DashboardController();
