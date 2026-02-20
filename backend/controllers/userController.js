const { User, Case } = require('../models');
const { logAudit } = require('../utils/auditLogger');

class UserController {
  // Get all users (admin only)
  async getAllUsers(req, res) {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admins can view all users'
        });
      }

      const { page = 1, limit = 10, role, isActive, search } = req.query;
      const offset = (page - 1) * limit;
      const where = {};

      if (role) where.role = role;
      if (isActive !== undefined) where.isActive = isActive === 'true';
      if (search) {
        where[Op.or] = [
          { fullName: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { department: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows: users } = await User.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        attributes: { exclude: ['password'] },
        order: [['createdAt', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(count / limit),
            totalItems: count,
            itemsPerPage: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching users',
        error: error.message
      });
    }
  }

  // Get user by ID
  async getUserById(req, res) {
    try {
      const { id } = req.params;

      // Users can only view their own profile unless they're admin
      if (req.user.role !== 'admin' && req.user.id !== id) {
        return res.status(403).json({
          success: false,
          message: 'You can only view your own profile'
        });
      }

      const user = await User.findByPk(id, {
        attributes: { exclude: ['password'] }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching user',
        error: error.message
      });
    }
  }

  // Update user (admin only)
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admins can update user details'
        });
      }

      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Update allowed fields
      const allowedFields = ['fullName', 'email', 'role', 'department', 'phone', 'isActive'];
      allowedFields.forEach(field => {
        if (updates[field] !== undefined) {
          user[field] = updates[field];
        }
      });

      await user.save();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'update',
        resource: 'user',
        resourceId: id,
        details: updates,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'User updated successfully',
        data: user.toSafeObject()
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating user',
        error: error.message
      });
    }
  }

  // Delete user (admin only)
  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admins can delete users'
        });
      }

      // Prevent deleting self
      if (req.user.id === id) {
        return res.status(400).json({
          success: false,
          message: 'You cannot delete your own account'
        });
      }

      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if user has active cases
      const activeCases = await Case.count({
        where: {
          [Op.or]: [
            { reporterId: id },
            { assignedToId: id }
          ],
          status: { [Op.notIn]: ['closed'] }
        }
      });

      if (activeCases > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete user. They have ${activeCases} active case(s). Please reassign or close them first.`
        });
      }

      await user.destroy();

      // Log audit
      await logAudit({
        userId: req.user.id,
        action: 'delete',
        resource: 'user',
        resourceId: id,
        details: { email: user.email },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting user',
        error: error.message
      });
    }
  }

  // Get investigators list (for case assignment)
  async getInvestigators(req, res) {
    try {
      const investigators = await User.findAll({
        where: {
          role: { [Op.in]: ['investigator', 'admin'] },
          isActive: true
        },
        attributes: ['id', 'fullName', 'email', 'department']
      });

      res.json({
        success: true,
        data: investigators
      });
    } catch (error) {
      console.error('Get investigators error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching investigators',
        error: error.message
      });
    }
  }
}

module.exports = new UserController();
